// Bouwt standalone/homeverse.html: de app in één bestand, om te openen in Claude-chat of offline.
// Gebruik: npm run standalone
// Stijlen komen uit src/app/globals.css en ui.css, woningen uit src/lib/data/listings.ts.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LISTINGS } from "../src/lib/data/listings";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

const css = [read("src/app/globals.css"), read("src/app/ui.css")].join("\n")
  // lettertypes komen hier van Google Fonts in plaats van uit npm
  .replace('"Plus Jakarta Sans Variable", ', "");
// JSON veilig in een <script> zetten
const data = JSON.stringify(LISTINGS).replace(/</g, "\\u003c").replace(new RegExp(String.fromCharCode(0x2028), "g"), "\\u2028").replace(new RegExp(String.fromCharCode(0x2029), "g"), "\\u2029");
const date = new Intl.DateTimeFormat("nl-BE", { day: "numeric", month: "long", year: "numeric" }).format(new Date());

const html = read("standalone/template.html")
  .replace("/*__CSS__*/", () => css)
  .replace("/*__DATA__*/[]", () => data)
  .replaceAll("__DATE__", date);

writeFileSync(join(root, "standalone/homeverse.html"), html);
console.log(`standalone/homeverse.html geschreven (${Math.round(html.length / 1024)} KB, ${LISTINGS.length} woningen)`);
