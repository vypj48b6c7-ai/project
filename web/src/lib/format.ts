import type { Fact, FactStatus, Property, PropertyType, SearchFilters, Transaction } from "./types";

const eur = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const int = new Intl.NumberFormat("nl-BE");

export const formatEuro = (n: number) => eur.format(n);
export const formatInt = (n: number) => int.format(n);

export function formatPrice(p: Property): string {
  if (p.price.value == null) return "Prijs op aanvraag";
  return p.transaction === "huur" ? `${eur.format(p.price.value)} / maand` : eur.format(p.price.value);
}

export function formatDate(iso: string, withTime = false): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("nl-BE", {
    day: "numeric", month: "long", year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Europe/Brussels",
  }).format(d);
}

export function addressLine(p: Property): string {
  const l = p.location;
  const street = l.street ? `${l.street}${l.number ? " " + l.number : ""}, ` : "";
  return `${street}${l.postalCode} ${l.district ?? l.municipality}`;
}

export function placeLine(p: Property): string {
  const l = p.location;
  return l.district ? `${l.district}, ${l.municipality}` : l.municipality;
}

export const STATUS_LABEL: Record<FactStatus, string> = {
  verified: "Bevestigd",
  estimate: "Schatting",
  demo: "Demo",
  missing: "Onbekend",
};

export function factText<T>(f: Fact<T>, unit = "", fmt?: (v: T) => string): string {
  if (f.value == null) return "Onbekend";
  return `${fmt ? fmt(f.value) : String(f.value)}${unit}`;
}

// --- Zoekparameters in de url (deelbaar, en de context blijft behouden bij navigatie) ---

const TYPES: PropertyType[] = ["Rijwoning", "Halfopen bebouwing", "Open bebouwing", "Appartement", "Pastorie", "Studio"];
export const PROPERTY_TYPES = TYPES;

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export function parseFilters(sp: Params): SearchFilters {
  const t = one(sp.transactie);
  const type = one(sp.type);
  const sort = one(sp.sorteer);
  return {
    transaction: t === "huur" || t === "koop" ? (t as Transaction) : undefined,
    place: one(sp.plaats)?.slice(0, 80) || undefined,
    type: TYPES.includes(type as PropertyType) ? (type as PropertyType) : undefined,
    priceMin: num(one(sp.prijsMin)),
    priceMax: num(one(sp.prijsMax)),
    bedroomsMin: num(one(sp.slaapkamers)),
    areaMin: num(one(sp.oppervlakte)),
    garden: one(sp.tuin) === "ja" || undefined,
    sort: sort === "prijs-op" || sort === "prijs-af" || sort === "nieuw" ? sort : "relevant",
  };
}

export function filtersToQuery(f: SearchFilters): string {
  const q = new URLSearchParams();
  if (f.transaction) q.set("transactie", f.transaction);
  if (f.place) q.set("plaats", f.place);
  if (f.type) q.set("type", f.type);
  if (f.priceMin != null) q.set("prijsMin", String(f.priceMin));
  if (f.priceMax != null) q.set("prijsMax", String(f.priceMax));
  if (f.bedroomsMin != null) q.set("slaapkamers", String(f.bedroomsMin));
  if (f.areaMin != null) q.set("oppervlakte", String(f.areaMin));
  if (f.garden) q.set("tuin", "ja");
  if (f.sort && f.sort !== "relevant") q.set("sorteer", f.sort);
  const s = q.toString();
  return s ? `?${s}` : "";
}
