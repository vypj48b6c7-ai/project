import type { Metadata } from "next";
import { StatusBadge } from "@/components/StatusBadge";
import { coverage, dataSource } from "@/lib/repo";

export const metadata: Metadata = { title: "Bronnen en dekking" };

const SOURCES = [
  { name: "immo.notaris.be", what: "Openbare verkopen van notarissen", how: "Alleen feiten en een link naar de advertentie. Geen foto's of teksten.", status: "Gekoppeld (4 woningen, handmatig)" },
  { name: "Geolocatiedienst Digitaal Vlaanderen", what: "Adres naar positie", how: "Opgezocht in je browser en per sessie bewaard.", status: "Gekoppeld" },
  { name: "NGI/IGN Cartoweb", what: "Achtergrondkaart", how: "Officiële Belgische kaart, gedempt weergegeven.", status: "Gekoppeld" },
  { name: "Makelaarssoftware (Skarabee, Whise e.a.)", what: "Huur- en koopaanbod", how: "Alleen met een contract per makelaar.", status: "Nog niet gekoppeld" },
  { name: "Immoweb, Zimmo, Immovlan", what: "Huur- en koopaanbod", how: "Alleen via een officieel akkoord. HOMEVERSE scrapet niet.", status: "Nog niet gekoppeld" },
  { name: "OpenStreetMap, De Lijn, VMM, IRCEL", what: "Buurt, vervoer, overstroming, luchtkwaliteit", how: "Open data met bron en datum per laag.", status: "In het v15-prototype; volgt in fase 6" },
];

// Woningen elke 5 minuten opnieuw ophalen, zodat de pagina niet op de bouwversie blijft hangen.
export const revalidate = 300;

export default async function SourcesPage() {
  const cov = await coverage();
  return (
    <div className="wrap" style={{ maxWidth: 960 }}>
      <div className="page-head">
        <p className="eyebrow">Over de gegevens</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>Bronnen en dekking</h1>
        <p>
          HOMEVERSE bevat nu <b>{cov.total}</b> woningen: {cov.listings} echte openbare verkopen en {cov.demo} demowoningen (geteld uit de {dataSource === "supabase" ? "database" : "lokale gegevens"}). Dat is een klein deel van de Belgische markt. We zeggen het zodra dat verandert.
        </p>
      </div>

      <div className="cmp-wrap">
        <table className="cmp" style={{ minWidth: 720 }}>
          <thead><tr><th scope="col">Bron</th><th scope="col">Waarvoor</th><th scope="col">Hoe</th><th scope="col">Status</th></tr></thead>
          <tbody>
            {SOURCES.map((s) => (
              <tr key={s.name}><th scope="row" style={{ color: "var(--text)", fontWeight: 600 }}>{s.name}</th><td>{s.what}</td><td>{s.how}</td><td>{s.status}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="section" aria-labelledby="labels" style={{ paddingTop: 48 }}>
        <h2 id="labels" style={{ fontSize: "var(--fs-xl)" }}>Wat de labels betekenen</h2>
        <ul className="list-plain" style={{ marginTop: 16 }}>
          <li className="attn"><StatusBadge status="verified" /><span className="small">Overgenomen uit de advertentie of een officiële bron, met datum van controle. Op de woningfiche staat dit label niet bij elke waarde, om de pagina rustig te houden.</span></li>
          <li className="attn"><StatusBadge status="estimate" /><span className="small">Berekend of afgeleid, met uitleg hoe.</span></li>
          <li className="attn"><StatusBadge status="missing" /><span className="small">Niet bekend. We vullen het niet in.</span></li>
          <li className="attn"><StatusBadge status="demo" /><span className="small">Verzonnen om te tonen hoe HOMEVERSE werkt. Geen echt aanbod.</span></li>
        </ul>
      </section>

      <section id="privacy" className="section" aria-labelledby="h-privacy" style={{ paddingTop: 48 }}>
        <h2 id="h-privacy" style={{ fontSize: "var(--fs-xl)" }}>Privacy</h2>
        <div className="stack small" style={{ marginTop: 16, gap: 12, maxWidth: "44em" }}>
          <p>Je huishouden, bewaarde woningen en vergelijkingen blijven op je toestel tot je een account maakt. Met een account staan ze in een database waar alleen jij bij kan (Row Level Security).</p>
          <p>We vragen geen namen of geboortedata van kinderen; een leeftijdsgroep volstaat. We verkopen of delen geen profielen.</p>
          <p>Je wist je gegevens op dit toestel via Mijn HOMEVERSE. Een account verwijderen volgt samen met het account.</p>
        </div>
      </section>
    </div>
  );
}
