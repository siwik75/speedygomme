import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Compass,
  Gauge,
  MapPin,
  MessageCircle,
  Phone,
  RadioTower,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Zap,
  Wrench
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { products, services, slotOptions } from "./data";
import type { ApiResult, Product, Season, Vehicle } from "./types";

const businessPhone = "+39 328 016 6240";
const today = new Date().toISOString().slice(0, 10);

const initialQuote = {
  name: "",
  phone: "",
  vehicle: "Auto" as Vehicle,
  size: "",
  season: "Estivo" as Season,
  quantity: "4",
  notes: "",
  privacy: false,
  company: "",
  startedAt: Date.now()
};

const initialBooking = {
  name: "",
  phone: "",
  service: "Cambio pneumatici",
  date: today,
  time: "09:30",
  vehicle: "",
  plate: "",
  notes: "",
  privacy: false,
  company: "",
  startedAt: Date.now()
};

function App() {
  const [season, setSeason] = useState<"Tutte" | Season>("Tutte");
  const [vehicle, setVehicle] = useState<"Tutti" | Vehicle>("Tutti");
  const [search, setSearch] = useState("");
  const [quote, setQuote] = useState(initialQuote);
  const [booking, setBooking] = useState(initialBooking);
  const [quoteStatus, setQuoteStatus] = useState<ApiResult | null>(null);
  const [bookingStatus, setBookingStatus] = useState<ApiResult | null>(null);
  const [isQuoteLoading, setQuoteLoading] = useState(false);
  const [isBookingLoading, setBookingLoading] = useState(false);

  const filteredProducts = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSeason = season === "Tutte" || product.season === season;
      const matchesVehicle = vehicle === "Tutti" || product.vehicle === vehicle;
      const matchesSearch =
        !needle ||
        `${product.brand} ${product.line} ${product.size} ${product.priceBand}`
          .toLowerCase()
          .includes(needle);
      return matchesSeason && matchesVehicle && matchesSearch;
    });
  }, [search, season, vehicle]);

  const selectProductForQuote = (product: Product) => {
    setQuote((current) => ({
      ...current,
      size: product.size,
      season: product.season,
      vehicle: product.vehicle === "SUV" ? "SUV" : product.vehicle === "Furgone" ? "Furgone" : "Auto",
      notes: `Vorrei disponibilita e prezzo per ${product.brand} ${product.line}.`
    }));
    document.getElementById("preventivo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submitQuote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuoteLoading(true);
    setQuoteStatus(null);

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quote)
      });
      const result = (await response.json()) as ApiResult;
      setQuoteStatus(result);
      if (result.ok) {
        setQuote({ ...initialQuote, startedAt: Date.now() });
      }
    } catch {
      setQuoteStatus({ ok: false, error: "Connessione non disponibile. Puoi chiamare direttamente l'officina." });
    } finally {
      setQuoteLoading(false);
    }
  };

  const submitBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBookingLoading(true);
    setBookingStatus(null);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking)
      });
      const result = (await response.json()) as ApiResult;
      setBookingStatus(result);
      if (result.ok) {
        setBooking({ ...initialBooking, startedAt: Date.now() });
      }
    } catch {
      setBookingStatus({ ok: false, error: "Prenotazione non inviata. Prova a chiamare l'officina." });
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Speedy Gomme Spinaceto">
          <span className="brand-mark">SG</span>
          <span>
            <strong>Speedy Gomme</strong>
            <small>Spinaceto - Eur - Pontina</small>
          </span>
        </a>
        <nav aria-label="Navigazione principale">
          <a href="#prodotti">Prodotti</a>
          <a href="#preventivo">Preventivo</a>
          <a href="#appuntamento">Appuntamento</a>
          <a href="#contatti">Contatti</a>
        </nav>
        <a className="header-call" href="tel:+393280166240">
          <Phone size={18} />
          {businessPhone}
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="speed-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="hero-copy">
            <p className="eyebrow">Gommista a Roma Sud, sulla Pontina</p>
            <h1>Speedy Gomme Spinaceto</h1>
            <p className="lead">
              Pneumatici, riparazioni, convergenza ed equilibratura per chi si muove tra Eur,
              Spinaceto, Mostacciano e via Pontina.
            </p>
            <div className="dynamic-dashboard" aria-label="Stato operativo">
              <span>
                <RadioTower size={17} />
                Richieste live
              </span>
              <strong>24/48h</strong>
              <small>disponibilita su molte misure</small>
            </div>
            <div className="hero-actions">
              <a className="button primary" href="#appuntamento">
                <CalendarCheck size={18} />
                Prenota ora
              </a>
              <a className="button secondary" href="#preventivo">
                <MessageCircle size={18} />
                Richiedi preventivo
              </a>
            </div>
            <div className="trust-strip" aria-label="Punti di forza">
              <span>
                <ShieldCheck size={17} />
                Numero controllato
              </span>
              <span>
                <Clock3 size={17} />
                Conferma rapida
              </span>
              <span>
                <Gauge size={17} />
                Montaggio rapido
              </span>
            </div>
          </div>
          <div className="hero-panel" aria-label="Riepilogo servizi rapidi">
            <div className="tire-orbit" aria-hidden="true">
              <span className="rim" />
              <span className="rim-dot dot-a" />
              <span className="rim-dot dot-b" />
              <span className="rim-dot dot-c" />
            </div>
            <div className="workshop-photo" role="img" aria-label="Pneumatici e attrezzatura da officina" />
            <div className="availability">
              <span className="pulse" />
              Appuntamenti con conferma operatore via Telegram
            </div>
            <dl>
              <div>
                <dt>Officina</dt>
                <dd>circa 500mq</dd>
              </div>
              <div>
                <dt>Zona</dt>
                <dd>Via Pontina 521A</dd>
              </div>
              <div>
                <dt>Specialita</dt>
                <dd>auto, moto, furgoni</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="section services-section" aria-labelledby="servizi-title">
          <div className="section-heading">
            <p className="eyebrow">Servizi gommista</p>
            <h2 id="servizi-title">Le richieste piu comuni, senza telefonate inutili.</h2>
            <p>
              Dalla sostituzione stagionale alla foratura improvvisa: scegli il servizio e
              lascia all'officina i dettagli utili per preparare l'intervento.
            </p>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.title}>
                <Wrench size={22} />
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="tag-row">
                  {service.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="motion-rail" aria-label="Servizi rapidi">
          <div>
            {[
              "Cambio gomme",
              "Convergenza",
              "Equilibratura",
              "Riparazione forature",
              "Cerchi in lega",
              "Pontina",
              "Cambio gomme",
              "Convergenza",
              "Equilibratura",
              "Riparazione forature",
              "Cerchi in lega",
              "Pontina"
            ].map((item, index) => (
                <span key={`${item}-${index}`}>
                  <Zap size={16} />
                  {item}
                </span>
              ))}
          </div>
        </section>

        <section className="section product-section" id="prodotti" aria-labelledby="prodotti-title">
          <div className="section-heading">
            <p className="eyebrow">Esplora prodotti</p>
            <h2 id="prodotti-title">Una vetrina gomme filtrabile prima del preventivo.</h2>
            <p>
              Le disponibilita sono indicative: l'officina conferma marca, alternativa e data
              di montaggio dopo la richiesta.
            </p>
          </div>

          <div className="filters" aria-label="Filtri prodotti">
            <label className="search-box">
              <Search size={18} />
              <input
                type="search"
                placeholder="Cerca marca, misura o linea"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label>
              <span>Stagione</span>
              <select value={season} onChange={(event) => setSeason(event.target.value as typeof season)}>
                <option>Tutte</option>
                <option>Estivo</option>
                <option>Invernale</option>
                <option>4 stagioni</option>
              </select>
            </label>
            <label>
              <span>Veicolo</span>
              <select value={vehicle} onChange={(event) => setVehicle(event.target.value as typeof vehicle)}>
                <option>Tutti</option>
                <option>Auto</option>
                <option>SUV</option>
                <option>Furgone</option>
                <option>Moto</option>
              </select>
            </label>
            <div className="result-chip" aria-live="polite">
              <strong>{filteredProducts.length}</strong>
              <span>risultati</span>
            </div>
          </div>

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-topline">
                  <span>{product.season}</span>
                  <strong>{product.availability}</strong>
                </div>
                <h3>{product.size}</h3>
                <p>{product.brand}</p>
                <div className="product-meta">
                  <span>{product.vehicle}</span>
                  <span>Cerchio {product.rim}</span>
                  <span>{product.priceBand}</span>
                </div>
                <ul>
                  {product.features.map((feature) => (
                    <li key={feature}>
                      <CheckCircle2 size={16} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button className="button compact" type="button" onClick={() => selectProductForQuote(product)}>
                  Preventivo su questa gomma
                  <ArrowRight size={16} />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="forms-band" aria-label="Preventivo e appuntamento">
          <div className="form-column" id="preventivo">
            <div className="form-heading">
              <SlidersHorizontal size={22} />
              <div>
                <p className="eyebrow">Richiesta preventivo</p>
                <h2>Misura, quantita e contatto verificato.</h2>
              </div>
            </div>
            <form onSubmit={submitQuote}>
              <input
                aria-hidden="true"
                className="honeypot"
                tabIndex={-1}
                autoComplete="off"
                value={quote.company}
                onChange={(event) => setQuote({ ...quote, company: event.target.value })}
              />
              <div className="field-grid">
                <label>
                  Nome
                  <input
                    required
                    minLength={2}
                    value={quote.name}
                    onChange={(event) => setQuote({ ...quote, name: event.target.value })}
                  />
                </label>
                <label>
                  Telefono
                  <input
                    required
                    inputMode="tel"
                    placeholder="+39 328 000 0000"
                    value={quote.phone}
                    onChange={(event) => setQuote({ ...quote, phone: event.target.value })}
                  />
                </label>
                <label>
                  Veicolo
                  <select
                    value={quote.vehicle}
                    onChange={(event) => setQuote({ ...quote, vehicle: event.target.value as Vehicle })}
                  >
                    <option>Auto</option>
                    <option>Moto</option>
                    <option>SUV</option>
                    <option>Furgone</option>
                  </select>
                </label>
                <label>
                  Misura gomme
                  <input
                    required
                    placeholder="205/55 R16"
                    value={quote.size}
                    onChange={(event) => setQuote({ ...quote, size: event.target.value })}
                  />
                </label>
                <label>
                  Tipo
                  <select
                    value={quote.season}
                    onChange={(event) => setQuote({ ...quote, season: event.target.value as Season })}
                  >
                    <option>Estivo</option>
                    <option>Invernale</option>
                    <option>4 stagioni</option>
                  </select>
                </label>
                <label>
                  Quantita
                  <select
                    value={quote.quantity}
                    onChange={(event) => setQuote({ ...quote, quantity: event.target.value })}
                  >
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Note
                <textarea
                  rows={4}
                  placeholder="Marca preferita, urgenza o modello auto"
                  value={quote.notes}
                  onChange={(event) => setQuote({ ...quote, notes: event.target.value })}
                />
              </label>
              <label className="check-line">
                <input
                  type="checkbox"
                  required
                  checked={quote.privacy}
                  onChange={(event) => setQuote({ ...quote, privacy: event.target.checked })}
                />
                Autorizzo il contatto per la gestione della richiesta.
              </label>
              <button className="button primary full" type="submit" disabled={isQuoteLoading}>
                {isQuoteLoading ? "Invio in corso..." : "Invia richiesta"}
              </button>
              {quoteStatus && <StatusMessage result={quoteStatus} />}
            </form>
          </div>

          <div className="form-column" id="appuntamento">
            <div className="form-heading">
              <CalendarCheck size={22} />
              <div>
                <p className="eyebrow">Prenotazione appuntamento</p>
                <h2>La richiesta arriva su Telegram per accettazione.</h2>
              </div>
            </div>
            <form onSubmit={submitBooking}>
              <input
                aria-hidden="true"
                className="honeypot"
                tabIndex={-1}
                autoComplete="off"
                value={booking.company}
                onChange={(event) => setBooking({ ...booking, company: event.target.value })}
              />
              <div className="field-grid">
                <label>
                  Nome
                  <input
                    required
                    minLength={2}
                    value={booking.name}
                    onChange={(event) => setBooking({ ...booking, name: event.target.value })}
                  />
                </label>
                <label>
                  Telefono
                  <input
                    required
                    inputMode="tel"
                    value={booking.phone}
                    onChange={(event) => setBooking({ ...booking, phone: event.target.value })}
                  />
                </label>
                <label>
                  Servizio
                  <select
                    value={booking.service}
                    onChange={(event) => setBooking({ ...booking, service: event.target.value })}
                  >
                    {services.slice(0, 5).map((service) => (
                      <option key={service.title}>{service.title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Data
                  <input
                    required
                    type="date"
                    min={today}
                    value={booking.date}
                    onChange={(event) => setBooking({ ...booking, date: event.target.value })}
                  />
                </label>
                <label>
                  Ora
                  <select value={booking.time} onChange={(event) => setBooking({ ...booking, time: event.target.value })}>
                    {slotOptions.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Targa o veicolo
                  <input
                    placeholder="Opzionale"
                    value={booking.vehicle}
                    onChange={(event) => setBooking({ ...booking, vehicle: event.target.value })}
                  />
                </label>
              </div>
              <label>
                Note
                <textarea
                  rows={4}
                  placeholder="Es. ho acquistato gomme online, devo solo montarle"
                  value={booking.notes}
                  onChange={(event) => setBooking({ ...booking, notes: event.target.value })}
                />
              </label>
              <label className="check-line">
                <input
                  type="checkbox"
                  required
                  checked={booking.privacy}
                  onChange={(event) => setBooking({ ...booking, privacy: event.target.checked })}
                />
                Autorizzo il contatto per conferma o proposta di nuovo orario.
              </label>
              <button className="button primary full" type="submit" disabled={isBookingLoading}>
                {isBookingLoading ? "Invio in corso..." : "Prenota con conferma"}
              </button>
              {bookingStatus && <StatusMessage result={bookingStatus} />}
            </form>
          </div>
        </section>

        <section className="section contact-section" id="contatti" aria-labelledby="contatti-title">
          <div className="section-heading">
            <p className="eyebrow">Dove siamo</p>
            <h2 id="contatti-title">Via Pontina 521A, Spinaceto / Eur, Roma.</h2>
            <p>
              Corsia laterale direzione Roma - Eur, subito dopo Harley-Davidson e prima del deposito camper.
            </p>
          </div>
          <div className="contact-layout">
            <div className="contact-list">
              <a href="tel:+393280166240">
                <Phone size={20} />
                {businessPhone}
              </a>
              <a href="mailto:info@eurspinacetogomme.it">
                <MessageCircle size={20} />
                info@eurspinacetogomme.it
              </a>
              <span>
                <MapPin size={20} />
                Via Pontina, 521A - 00128 Roma
              </span>
              <span>
                <Compass size={20} />
                Gommista Eur, Spinaceto, Mostacciano, Pontina
              </span>
            </div>
            <iframe
              title="Mappa Speedy Gomme Spinaceto"
              src="https://www.openstreetmap.org/export/embed.html?bbox=12.4206%2C41.7552%2C12.4592%2C41.7863&layer=mapnik&marker=41.7708%2C12.4395"
              loading="lazy"
            />
          </div>
        </section>

        <section className="seo-section" aria-label="Informazioni utili">
          <Sparkles size={20} />
          <p>
            Pneumatici, montaggio gomme, riparazione forature, convergenza, equilibratura e
            assistenza per chi cerca un gommista a Spinaceto, Eur, Mostacciano e sulla Pontina.
          </p>
        </section>
      </main>
    </>
  );
}

function StatusMessage({ result }: { result: ApiResult }) {
  return (
    <div className={result.ok ? "status ok" : "status error"} role="status">
      {result.ok ? <CheckCircle2 size={18} /> : <ShieldCheck size={18} />}
      <span>{result.message ?? result.error}</span>
    </div>
  );
}

export default App;
