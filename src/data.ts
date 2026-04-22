import type { Product, Service, SlotOption } from "./types";

export const services: Service[] = [
  {
    title: "Cambio pneumatici",
    description: "Montaggio estivo, invernale e 4 stagioni per auto, SUV, moto e furgoni.",
    tags: ["Pit-stop", "Auto", "Moto"]
  },
  {
    title: "Convergenza ed equilibratura",
    description: "Assetto ruote e bilanciatura per ridurre vibrazioni, consumo e deriva.",
    tags: ["Assetto", "Comfort", "Sicurezza"]
  },
  {
    title: "Riparazione forature",
    description: "Diagnosi rapida e riparazioni express su pneumatici riparabili.",
    tags: ["Express", "Pontina", "Emergenze"]
  },
  {
    title: "Cerchi e accessori",
    description: "Cerchi in lega, borchie, catene da neve e accessori su ordinazione.",
    tags: ["Accessori", "Su ordine", "Consulenza"]
  },
  {
    title: "Assistenza meccanica",
    description: "Controlli complementari per rimettere il veicolo in strada senza attese inutili.",
    tags: ["Check", "Officina", "Roma Sud"]
  },
  {
    title: "Soccorso sulla Pontina",
    description: "Supporto per pneumatici danneggiati e coordinamento carroattrezzi.",
    tags: ["Pontina", "Supporto", "Rapido"]
  }
];

export const products: Product[] = [
  {
    id: "touring-205-55-r16",
    brand: "Michelin / Continental",
    line: "Touring comfort",
    size: "205/55 R16",
    season: "Estivo",
    vehicle: "Auto",
    rim: 16,
    width: 205,
    priceBand: "Premium",
    availability: "24/48h",
    features: ["Bassa rumorosita", "Ottima frenata", "Lunga durata"]
  },
  {
    id: "allseason-225-45-r17",
    brand: "Goodyear / Pirelli",
    line: "Quattro stagioni",
    size: "225/45 R17",
    season: "4 stagioni",
    vehicle: "Auto",
    rim: 17,
    width: 225,
    priceBand: "Premium",
    availability: "Su richiesta",
    features: ["Uso urbano", "M+S", "Buona resa annuale"]
  },
  {
    id: "winter-195-65-r15",
    brand: "Hankook / Kleber",
    line: "Winter safe",
    size: "195/65 R15",
    season: "Invernale",
    vehicle: "Auto",
    rim: 15,
    width: 195,
    priceBand: "Qualita",
    availability: "Disponibile",
    features: ["Grip sul bagnato", "Neve leggera", "Consumo equilibrato"]
  },
  {
    id: "suv-235-55-r18",
    brand: "Bridgestone / Yokohama",
    line: "SUV control",
    size: "235/55 R18",
    season: "Estivo",
    vehicle: "SUV",
    rim: 18,
    width: 235,
    priceBand: "Premium",
    availability: "24/48h",
    features: ["Spalla rinforzata", "Stabilita", "Viaggi lunghi"]
  },
  {
    id: "van-215-65-r16c",
    brand: "Kumho / Firestone",
    line: "Van cargo",
    size: "215/65 R16C",
    season: "Estivo",
    vehicle: "Furgone",
    rim: 16,
    width: 215,
    priceBand: "Lavoro",
    availability: "Su richiesta",
    features: ["Carico elevato", "Resistenza", "Uso professionale"]
  },
  {
    id: "budget-185-65-r15",
    brand: "Nexen / Laufenn",
    line: "Smart value",
    size: "185/65 R15",
    season: "4 stagioni",
    vehicle: "Auto",
    rim: 15,
    width: 185,
    priceBand: "Convenienza",
    availability: "Disponibile",
    features: ["Prezzo competitivo", "Uso cittadino", "Rotazione semplice"]
  }
];

export const slotOptions: SlotOption[] = [
  { value: "08:30", label: "08:30" },
  { value: "09:30", label: "09:30" },
  { value: "10:30", label: "10:30" },
  { value: "11:30", label: "11:30" },
  { value: "15:00", label: "15:00" },
  { value: "16:00", label: "16:00" },
  { value: "17:00", label: "17:00" }
];
