// Veilige verbindingstest met Supabase. Gebruik: npm run db:check
// Leest web/.env.local, toont nooit de sleutel of de volledige url, en controleert:
//  1. dat er geen secret of service_role key in een publieke variabele staat
//  2. dat de woningen leesbaar zijn (migratie en seed uitgevoerd)
//  3. dat schrijven met de publieke sleutel geweigerd wordt (Row Level Security)
//  4. dat gebruikersgegevens zonder aanmelding niet zichtbaar zijn
//  5. dat aanmelden met e-mail aan staat
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const envPath = process.env.HV_ENV_FILE || join(dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
const env = {};
try {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {
  console.error("✗ web/.env.local niet gevonden.");
  process.exit(1);
}

const url = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
let failed = 0;
const ok = (m) => console.log(`✓ ${m}`);
const bad = (m) => { failed++; console.log(`✗ ${m}`); };
const info = (m) => console.log(`  ${m}`);

// 1. Sleutelcontrole, zonder de sleutel te tonen
if (!url || !key) { bad("NEXT_PUBLIC_SUPABASE_URL of NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ontbreekt."); process.exit(1); }
const jwtRole = (() => { try { return JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role; } catch { return null; } })();
if (key.startsWith("sb_secret_") || jwtRole === "service_role") {
  bad("De publieke variabele bevat een SECRET of service_role key. Vervang ze meteen door de publishable key en roteer de secret key in Supabase.");
  process.exit(1);
}
if (key.startsWith("sb_publishable_") || jwtRole === "anon") ok("Publieke sleutel herkend (publishable of anon).");
else bad("Onbekend sleuteltype; verwacht een publishable key (sb_publishable_…).");
if (env.NEXT_PUBLIC_SUPABASE_URL && /\/rest\/v1\/?$/.test(env.NEXT_PUBLIC_SUPABASE_URL)) info("Let op: zet de url zonder /rest/v1 in .env.local.");
let host = "?";
try { host = new URL(url).host; } catch { bad("De url is ongeldig."); process.exit(1); }
info(`Project: …${host.includes(".") ? host.slice(host.indexOf(".")) : ""} (naam verborgen)`);

const h = { apikey: key, Authorization: `Bearer ${key}` };
const call = async (path, init = {}) => {
  try {
    const r = await fetch(url + path, { ...init, headers: { ...h, ...(init.headers || {}) }, signal: AbortSignal.timeout(15000) });
    let body = null;
    try { body = await r.json(); } catch { /* geen json */ }
    return { status: r.status, body };
  } catch (e) {
    return { status: 0, body: { message: e.name === "TimeoutError" ? "time-out" : "geen verbinding" } };
  }
};

// 2. Woningen lezen
const props = await call("/rest/v1/properties?select=id,origin&published=eq.true");
if (props.status === 0) { bad(`Supabase niet bereikbaar (${props.body.message}).`); process.exit(1); }
if (props.status === 401) { bad("Sleutel geweigerd (401). Controleer de publishable key."); process.exit(1); }
if (props.status === 404 || props.body?.code === "PGRST205" || props.body?.code === "42P01") {
  bad("Tabel 'properties' bestaat niet. Voer supabase/migrations/0001_foundation.sql uit in de SQL Editor.");
} else if (props.status === 200) {
  const rows = props.body ?? [];
  const real = rows.filter((r) => r.origin === "listing").length;
  if (rows.length === 0) bad("Tabel 'properties' is leeg. Voer supabase/seed.sql uit in de SQL Editor.");
  else ok(`Woningen leesbaar: ${rows.length} (${real} echte, ${rows.length - real} demo).`);
} else bad(`Woningen lezen gaf HTTP ${props.status}.`);

// 3. Schrijven moet geweigerd worden
const write = await call("/rest/v1/property_sources", {
  method: "POST",
  headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
  body: JSON.stringify({ id: "hv-rls-test", name: "RLS-test", kind: "demo" }),
});
if (write.status === 401 || write.status === 403) ok("Schrijven met de publieke sleutel wordt geweigerd (RLS werkt).");
else if (write.status === 404) info("Schrijftest overgeslagen: tabellen bestaan nog niet.");
else if (write.status >= 200 && write.status < 300) bad("GEVAAR: schrijven met de publieke sleutel lukte. Row Level Security staat niet aan op property_sources. Verwijder de rij 'hv-rls-test' en voer de migratie opnieuw uit.");
else info(`Schrijftest gaf HTTP ${write.status}.`);

// 4. Gebruikersgegevens zonder aanmelding
const hh = await call("/rest/v1/household_profiles?select=user_id&limit=1");
if (hh.status === 401 || hh.status === 403) ok("Huishoudens zijn volledig afgesloten zonder aanmelding.");
else if (hh.status === 200 && Array.isArray(hh.body) && hh.body.length === 0) ok("Huishoudens zijn niet zichtbaar zonder aanmelding.");
else if (hh.status === 200) bad("GEVAAR: huishoudens zijn zichtbaar zonder aanmelding.");
else if (hh.status !== 404) info(`Huishoudtest gaf HTTP ${hh.status}.`);

// 5. Aanmelden met e-mail
const auth = await call("/auth/v1/settings");
if (auth.status === 200) {
  if (auth.body?.external?.email) ok("Aanmelden met e-mail staat aan.");
  else bad("Aanmelden met e-mail staat uit (Authentication → Providers → Email).");
} else info(`Auth-instellingen gaven HTTP ${auth.status}.`);

console.log(failed ? `\n${failed} probleem${failed > 1 ? "en" : ""} gevonden.` : "\nAlles in orde.");
process.exit(failed ? 1 : 0);
