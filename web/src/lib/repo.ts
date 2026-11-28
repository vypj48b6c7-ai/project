import "server-only";
import { createClient } from "@supabase/supabase-js";
import { LISTINGS } from "./data/listings";
import type { Property, SearchFilters } from "./types";

// Datalaag. Met NEXT_PUBLIC_SUPABASE_URL en NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY leest HOMEVERSE
// uit Supabase (tabel `properties`, zie supabase/migrations). Zonder die instellingen gebruikt
// het de lokale lijst, zodat de app ook zonder backend volledig werkt.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

export const dataSource: "supabase" | "lokaal" = supabase ? "supabase" : "lokaal";

async function all(): Promise<Property[]> {
  if (!supabase) return LISTINGS;
  const { data, error } = await supabase.from("properties").select("data").eq("published", true);
  if (error) {
    // Geen stille terugval: de fout komt in de serverlog en de pagina toont geen verouderde data als actueel.
    const missing = error.code === "PGRST205" || error.code === "42P01";
    console.error(
      missing
        ? "Supabase: tabel 'properties' bestaat niet. Voer supabase/migrations/0001_foundation.sql en supabase/seed.sql uit (zie README)."
        : `Supabase: woningen laden mislukt (${error.code ?? "?"}): ${error.message}`,
    );
    throw new Error("Woningen konden niet geladen worden.");
  }
  return (data ?? []).map((r) => r.data as Property);
}

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export function matchesPlace(p: Property, q: string): boolean {
  const n = norm(q);
  if (!n) return true;
  const l = p.location;
  return [l.municipality, l.district, l.postalCode, l.street, l.province].some((f) => f && norm(f).includes(n));
}

export function applyFilters(list: Property[], f: SearchFilters): Property[] {
  const out = list.filter((p) => {
    if (f.transaction && p.transaction !== f.transaction) return false;
    if (f.place && !matchesPlace(p, f.place)) return false;
    if (f.type && p.type !== f.type) return false;
    const price = p.price.value;
    if (f.priceMax != null && (price == null || price > f.priceMax)) return false;
    if (f.priceMin != null && (price == null || price < f.priceMin)) return false;
    if (f.bedroomsMin != null && (p.bedrooms.value ?? 0) < f.bedroomsMin) return false;
    // Woningen zonder gekende oppervlakte vallen weg bij een oppervlaktefilter: we gokken niet.
    if (f.areaMin != null && (p.livingArea.value ?? 0) < f.areaMin) return false;
    if (f.garden && p.garden.value !== true) return false;
    return true;
  });
  const byPrice = (a: Property, b: Property) => (a.price.value ?? Infinity) - (b.price.value ?? Infinity);
  switch (f.sort) {
    case "prijs-op": return out.sort(byPrice);
    case "prijs-af": return out.sort((a, b) => byPrice(b, a));
    case "nieuw": return out.sort((a, b) => b.lastVerifiedOn.localeCompare(a.lastVerifiedOn));
    default:
      // Echte advertenties voor demonstratiewoningen, daarna op prijs.
      return out.sort((a, b) => (a.origin === b.origin ? byPrice(a, b) : a.origin === "listing" ? -1 : 1));
  }
}

export async function getProperties(f: SearchFilters = {}): Promise<Property[]> {
  return applyFilters(await all(), f);
}

export async function getProperty(id: string): Promise<Property | null> {
  return (await all()).find((p) => p.id === id) ?? null;
}

export async function getPropertiesByIds(ids: string[]): Promise<Property[]> {
  const list = await all();
  return ids.map((id) => list.find((p) => p.id === id)).filter((p): p is Property => Boolean(p));
}

export async function coverage() {
  const list = await all();
  return {
    total: list.length,
    listings: list.filter((p) => p.origin === "listing").length,
    demo: list.filter((p) => p.origin === "demo").length,
  };
}
