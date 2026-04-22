import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import { z } from "zod";

const app = express();
const port = Number(process.env.PORT ?? 8787);
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:5173";
const businessPhone = process.env.PUBLIC_BUSINESS_PHONE ?? "+393280166240";
const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
const telegramChatId = process.env.TELEGRAM_CHAT_ID;
const telegramWebhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
const appointments = new Map();

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: frontendOrigin }));
app.use(express.json({ limit: "32kb" }));
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 24,
    standardHeaders: true,
    legacyHeaders: false
  })
);

const baseFields = {
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(28),
  notes: z.string().trim().max(900).optional().default(""),
  privacy: z.literal(true),
  company: z.string().max(0).optional().default(""),
  startedAt: z.number().int().positive()
};

const quoteSchema = z.object({
  ...baseFields,
  vehicle: z.enum(["Auto", "Moto", "SUV", "Furgone"]),
  size: z.string().trim().min(5).max(40),
  season: z.enum(["Estivo", "Invernale", "4 stagioni"]),
  quantity: z.coerce.number().int().min(1).max(6)
});

const appointmentSchema = z.object({
  ...baseFields,
  service: z.string().trim().min(3).max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  vehicle: z.string().trim().max(80).optional().default(""),
  plate: z.string().trim().max(20).optional().default("")
});

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    telegramConfigured: Boolean(telegramToken && telegramChatId),
    businessPhoneVerified: normalizeItalianPhone(businessPhone).ok
  });
});

app.post("/api/quote", async (request, response) => {
  const parsed = quoteSchema.safeParse(request.body);
  const guard = guardRequest(request.body);

  if (!parsed.success || !guard.ok) {
    return response.status(400).json({ ok: false, error: guard.error ?? "Dati non validi." });
  }

  const phone = normalizeItalianPhone(parsed.data.phone);
  if (!phone.ok) {
    return response.status(400).json({ ok: false, error: phone.error });
  }

  const message = [
    "<b>Nuovo preventivo gomme</b>",
    `Nome: ${escapeHtml(parsed.data.name)}`,
    `Telefono: ${phone.value}`,
    `Veicolo: ${parsed.data.vehicle}`,
    `Misura: ${escapeHtml(parsed.data.size)}`,
    `Tipo: ${parsed.data.season}`,
    `Quantita: ${parsed.data.quantity}`,
    parsed.data.notes ? `Note: ${escapeHtml(parsed.data.notes)}` : ""
  ]
    .filter(Boolean)
    .join("\n");

  await notifyTelegram(message);
  return response.json({
    ok: true,
    message: "Richiesta inviata. Ti contatteremo al numero verificato nel formato italiano."
  });
});

app.post("/api/appointments", async (request, response) => {
  const parsed = appointmentSchema.safeParse(request.body);
  const guard = guardRequest(request.body);

  if (!parsed.success || !guard.ok) {
    return response.status(400).json({ ok: false, error: guard.error ?? "Dati non validi." });
  }

  const phone = normalizeItalianPhone(parsed.data.phone);
  if (!phone.ok) {
    return response.status(400).json({ ok: false, error: phone.error });
  }

  const startsAt = new Date(`${parsed.data.date}T${parsed.data.time}:00+02:00`);
  if (Number.isNaN(startsAt.getTime()) || startsAt < new Date()) {
    return response.status(400).json({ ok: false, error: "Scegli una data futura." });
  }

  const appointmentId = randomUUID();
  const appointment = {
    ...parsed.data,
    id: appointmentId,
    phone: phone.value,
    status: "pending",
    createdAt: new Date().toISOString()
  };
  appointments.set(appointmentId, appointment);

  const text = [
    "<b>Nuovo appuntamento da confermare</b>",
    `ID: <code>${appointmentId}</code>`,
    `Nome: ${escapeHtml(appointment.name)}`,
    `Telefono: ${appointment.phone}`,
    `Servizio: ${escapeHtml(appointment.service)}`,
    `Quando: ${appointment.date} alle ${appointment.time}`,
    appointment.vehicle ? `Veicolo: ${escapeHtml(appointment.vehicle)}` : "",
    appointment.plate ? `Targa: ${escapeHtml(appointment.plate)}` : "",
    appointment.notes ? `Note: ${escapeHtml(appointment.notes)}` : ""
  ]
    .filter(Boolean)
    .join("\n");

  await notifyTelegram(text, {
    inline_keyboard: [
      [
        { text: "Accetta", callback_data: `appointment:accept:${appointmentId}` },
        { text: "Rifiuta", callback_data: `appointment:reject:${appointmentId}` }
      ]
    ]
  });

  return response.json({
    ok: true,
    appointmentId,
    message: "Richiesta inviata. L'appuntamento resta in attesa di accettazione operatore."
  });
});

app.post("/api/telegram/webhook", async (request, response) => {
  if (telegramWebhookSecret) {
    const secretHeader = request.header("x-telegram-bot-api-secret-token");
    if (secretHeader !== telegramWebhookSecret) {
      return response.sendStatus(401);
    }
  }

  const callback = request.body?.callback_query;
  const data = callback?.data;
  if (typeof data !== "string" || !data.startsWith("appointment:")) {
    return response.json({ ok: true });
  }

  const [, action, appointmentId] = data.split(":");
  const appointment = appointments.get(appointmentId);
  if (!appointment) {
    await answerCallback(callback.id, "Appuntamento non trovato.");
    return response.json({ ok: true });
  }

  appointment.status = action === "accept" ? "accepted" : "rejected";
  appointment.updatedAt = new Date().toISOString();
  appointments.set(appointmentId, appointment);

  const label = appointment.status === "accepted" ? "ACCETTATO" : "RIFIUTATO";
  await answerCallback(callback.id, `Appuntamento ${label.toLowerCase()}.`);
  await editTelegramMessage(callback.message?.chat?.id, callback.message?.message_id, [
    `<b>Appuntamento ${label}</b>`,
    `ID: <code>${appointmentId}</code>`,
    `Nome: ${escapeHtml(appointment.name)}`,
    `Telefono: ${appointment.phone}`,
    `Servizio: ${escapeHtml(appointment.service)}`,
    `Quando: ${appointment.date} alle ${appointment.time}`
  ].join("\n"));

  return response.json({ ok: true });
});

app.listen(port, () => {
  const phoneStatus = normalizeItalianPhone(businessPhone).ok ? "validato" : "non valido";
  console.log(`Speedy Gomme API su http://localhost:${port}`);
  console.log(`Telefono pubblico ${phoneStatus}: ${businessPhone}`);
});

function guardRequest(body) {
  if (body?.company) {
    return { ok: false, error: "Richiesta bloccata dal filtro anti-spam." };
  }

  if (typeof body?.startedAt !== "number") {
    return { ok: false, error: "Sessione modulo non valida." };
  }

  const elapsed = Date.now() - body.startedAt;
  if (elapsed < 3500) {
    return { ok: false, error: "Invio troppo rapido. Attendi qualche secondo e riprova." };
  }

  if (elapsed > 1000 * 60 * 60 * 3) {
    return { ok: false, error: "Modulo scaduto. Ricarica la pagina e riprova." };
  }

  return { ok: true };
}

function normalizeItalianPhone(value) {
  const raw = String(value ?? "").trim();
  const compact = raw.replace(/[()\s.-]/g, "");
  const normalized = compact.startsWith("00")
    ? `+${compact.slice(2)}`
    : compact.startsWith("+")
      ? compact
      : compact.startsWith("39")
        ? `+${compact}`
        : `+39${compact}`;

  if (!/^\+39\d{8,11}$/.test(normalized)) {
    return { ok: false, error: "Inserisci un numero italiano valido, es. +39 328 000 0000." };
  }

  return { ok: true, value: normalized };
}

async function notifyTelegram(text, replyMarkup) {
  if (!telegramToken || !telegramChatId) {
    console.info("Telegram non configurato. Messaggio:", text);
    return;
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: telegramChatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: replyMarkup
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Errore Telegram:", errorText);
    }
  } catch (error) {
    console.error("Telegram non raggiungibile:", error);
  }
}

async function answerCallback(callbackQueryId, text) {
  if (!telegramToken || !callbackQueryId) return;
  await fetch(`https://api.telegram.org/bot${telegramToken}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: callbackQueryId, text })
  });
}

async function editTelegramMessage(chatId, messageId, text) {
  if (!telegramToken || !chatId || !messageId) return;
  await fetch(`https://api.telegram.org/bot${telegramToken}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: "HTML"
    })
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
