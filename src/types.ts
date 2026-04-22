export type Season = "Estivo" | "Invernale" | "4 stagioni";
export type Vehicle = "Auto" | "Moto" | "SUV" | "Furgone";

export interface Product {
  id: string;
  brand: string;
  line: string;
  size: string;
  season: Season;
  vehicle: Vehicle;
  rim: number;
  width: number;
  priceBand: string;
  availability: string;
  features: string[];
}

export interface Service {
  title: string;
  description: string;
  tags: string[];
}

export interface SlotOption {
  value: string;
  label: string;
}

export interface ApiResult {
  ok: boolean;
  message?: string;
  error?: string;
  appointmentId?: string;
}
