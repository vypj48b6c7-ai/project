// Maakt supabase/seed.sql uit de woningenlijst in src/lib/data/listings.ts.
// Gebruik: npm run db:seed-sql
// De SQL voer je uit in de SQL Editor van Supabase. Er is geen service_role key voor nodig.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LISTINGS } from "../src/lib/data/listings";

const here = dirname(fileURLToPath(import.meta.url));
const q = (v: string | null | undefined) => (v == null ? "null" : `'${v.replace(/'/g, "''")}'`);
const n = (v: number | null | undefined) => (v == null ? "null" : String(v));

const rows = LISTINGS.map((p) => {
  const src = p.origin === "demo" ? "demo" : "notaris";
  const point = p.location.coords ? `st_setsrid(st_makepoint(${p.location.coords[1]}, ${p.location.coords[0]}), 4326)::geography` : "null";
  return `(${[
    q(p.id), q(src), q(p.source.externalId ?? p.id), q(p.source.url), q(p.origin), q(p.transaction), q(p.type), q(p.status),
    n(p.price.value), n(p.bedrooms.value), n(p.livingArea.value), q(p.location.postalCode), q(p.location.municipality),
    point, q(p.location.precision), `${q(JSON.stringify(p))}::jsonb`, "true", q(p.publishedOn), q(p.lastVerifiedOn),
  ].join(", ")})`;
});

const sql = `-- HOMEVERSE: startgegevens (gegenereerd door scripts/generate-seed.ts, niet met de hand aanpassen)
-- Uitvoeren in de SQL Editor van Supabase, NA migrations/0001_foundation.sql.
-- Opnieuw uitvoeren is veilig: bestaande woningen worden bijgewerkt.

insert into properties (
  id, source_id, source_external_id, source_url, origin, transaction, property_type, status,
  price_eur, bedrooms, living_area_m2, postal_code, municipality,
  location, location_precision, data, published, published_on, last_verified_on
) values
${rows.join(",\n")}
on conflict (id) do update set
  source_url = excluded.source_url, status = excluded.status, price_eur = excluded.price_eur,
  bedrooms = excluded.bedrooms, living_area_m2 = excluded.living_area_m2, location = excluded.location,
  location_precision = excluded.location_precision, data = excluded.data, published = excluded.published,
  last_verified_on = excluded.last_verified_on, updated_at = now();
`;

const out = join(here, "..", "supabase", "seed.sql");
writeFileSync(out, sql);
console.log(`seed.sql geschreven: ${LISTINGS.length} woningen`);
