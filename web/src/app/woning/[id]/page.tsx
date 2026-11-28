import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cube, Doc, External, Route, Sun, Users } from "@/components/Icons";
import { LivingFit } from "@/components/LivingFit";
import { PropertyMedia } from "@/components/PropertyMedia";
import { CompareButton, SaveButton } from "@/components/SaveButtons";
import { FactValue, StatusBadge } from "@/components/StatusBadge";
import { addressLine, formatDate, formatInt, formatPrice, placeLine } from "@/lib/format";
import { getProperty } from "@/lib/repo";
import type { Fact } from "@/lib/types";
import { SingleMap } from "./SingleMap";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProperty((await params).id);
  return p ? { title: `${p.title}, ${placeLine(p)}`, description: p.description } : { title: "Woning niet gevonden" };
}

const SECTIONS = [
  ["overzicht", "Overzicht"],
  ["ligging", "Ligging"],
  ["leven", "Leven hier"],
  ["ervaren", "Ervaren"],
  ["dossier", "Dossier"],
] as const;

type Row = { label: string; fact: Fact<unknown>; unit?: string; format?: (v: unknown) => string };

export default async function PropertyPage({ params }: Props) {
  const p = await getProperty((await params).id);
  if (!p) notFound();

  const l = p.location;
  const num = (v: unknown) => (typeof v === "number" ? formatInt(v) : String(v));
  const rows: Row[] = [
    { label: "Type", fact: { value: p.type, status: p.origin === "demo" ? "demo" : "verified" } },
    { label: "Slaapkamers", fact: p.bedrooms },
    { label: "Badkamers", fact: p.bathrooms },
    { label: "Bewoonbare oppervlakte", fact: p.livingArea, unit: " m²" },
    { label: "Perceel", fact: p.plotArea, unit: " m²" },
    { label: "Bouwjaar", fact: p.buildYear, format: String },
    { label: "EPC-label", fact: p.epcLabel },
    { label: "Energieverbruik", fact: p.epcKwh, unit: " kWh/m² per jaar" },
    { label: "Verwarming", fact: p.heating },
    { label: "Tuin", fact: p.garden, format: (v) => (v ? "Ja" : "Nee") },
    { label: "Parking", fact: p.parking },
    { label: "Gevels", fact: p.facades },
    { label: "Beschikbaar vanaf", fact: p.availableFrom, format: (v) => formatDate(String(v)) },
  ];

  return (
    <article>
      <div className="wrap">
        <nav className="crumbs" aria-label="Kruimelpad">
          <Link href="/zoeken">Ontdekken</Link><span aria-hidden="true">/</span>
          <Link href={`/zoeken?transactie=${p.transaction}`}>{p.transaction === "huur" ? "Huren" : "Kopen"}</Link><span aria-hidden="true">/</span>
          <Link href={`/zoeken?transactie=${p.transaction}&plaats=${encodeURIComponent(l.municipality)}`}>{l.municipality}</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{l.street ? `${l.street} ${l.number ?? ""}` : p.title}</span>
        </nav>

        {p.origin === "demo" && (
          <div className="callout" style={{ marginBottom: 20 }}>
            <b>Demowoning.</b> Deze woning toont hoe HOMEVERSE werkt. {l.street ? "Het adres is echt, maar huurprijs" : "Huurprijs"}, beschikbaarheid en kenmerken zijn verzonnen. Er is geen advertentie gekoppeld.
          </div>
        )}

        <header className="p-head">
          <div>
            <p className="eyebrow">{p.type} · {p.transaction === "huur" ? "Te huur" : "Te koop"}</p>
            <h1 style={{ marginTop: 8 }}>{l.street ? `${l.street} ${l.number ?? ""}` : p.title}</h1>
            <p className="muted" style={{ marginTop: 8 }}>{l.postalCode} {placeLine(p)} · {l.province}</p>
          </div>
          <div className="p-price">
            <span className="xs muted">{p.priceLabel}</span>
            <b className="num">{formatPrice(p)}</b>
            {p.price.status !== "verified" && <StatusBadge status={p.price.status} />}
          </div>
        </header>

        <div className="p-gallery">
          <PropertyMedia p={p} />
          <div className="p-gallery-side">
            <div className="media" style={{ background: "var(--sage-soft)", display: "grid", placeItems: "center", textAlign: "center", padding: 24 }}>
              <p className="small muted">Plattegrond<br /><span className="xs">Nog niet beschikbaar. Vraag hem aan de {p.agent?.role.toLowerCase() ?? "eigenaar"}.</span></p>
            </div>
            <div className="media" style={{ background: "var(--ivory-2)", display: "grid", placeItems: "center", textAlign: "center", padding: 24 }}>
              <p className="small muted">360°-rondleiding<br /><span className="xs">Nog geen opnames voor deze woning.</span></p>
            </div>
          </div>
        </div>
      </div>

      <nav className="tabs" aria-label="Onderdelen van deze woning">
        <div className="wrap tabs-in">
          {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
      </nav>

      <div className="wrap p-body">
        <div>
          <section id="overzicht" className="p-sec" aria-labelledby="h-overzicht">
            <h2 id="h-overzicht">Overzicht</h2>
            <p style={{ maxWidth: "44em" }}>{p.description}</p>
            {p.highlights.length > 0 && (
              <ul className="specs" style={{ margin: "16px 0 24px" }}>
                {p.highlights.map((h) => <li key={h}>· {h}</li>)}
              </ul>
            )}
            <dl className="facts">
              {rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd><FactValue fact={r.fact} unit={r.unit} format={r.format ?? num} /></dd>
                </div>
              ))}
            </dl>
            <p className="note" style={{ marginTop: 12 }}>
              {p.origin === "listing"
                ? `Waarden zonder label zijn bevestigd door ${p.source.name} (gecontroleerd op ${formatDate(p.lastVerifiedOn)}). Beweeg over een waarde voor de bron.`
                : "Alle kenmerken van deze demowoning zijn verzonnen."}
            </p>
          </section>

          <section id="ligging" className="p-sec" aria-labelledby="h-ligging">
            <h2 id="h-ligging">Ligging</h2>
            <p className="small" style={{ marginBottom: 12 }}>{addressLine(p)}</p>
            <div style={{ height: 380, borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)", background: "var(--sage-soft)", position: "relative" }}>
              <SingleMap p={p} />
            </div>
            <p className="note" style={{ marginTop: 8 }}>
              {!l.coords && l.street
                ? "De positie wordt opgezocht via de geolocatiedienst van Digitaal Vlaanderen. Lukt dat niet, dan tonen we geen punt in plaats van een gok."
                : l.precision === "adres" ? "Positie op adresniveau."
                : l.precision === "straat" ? `Positie bij benadering, op straatniveau.${l.coordsNote ? ` ${l.coordsNote}` : ""}`
                : "Alleen de gemeente is bekend: de kaart toont de gemeente, niet de woning."}
            </p>
            <div className="module" style={{ marginTop: 20 }}>
              <div>
                <b>Buurt: scholen, winkels, vervoer en risico&apos;s</b>
                <p className="small muted">Komt in fase 6, met OpenStreetMap, De Lijn en de kaarten van VMM en IRCEL. In het v15-prototype werkt een eerste versie al.</p>
              </div>
              <StatusBadge status="missing" label="In ontwikkeling" />
            </div>
          </section>

          <section id="leven" className="p-sec" aria-labelledby="h-leven">
            <h2 id="h-leven">Leven hier</h2>
            <LivingFit p={p} />
          </section>

          <section id="ervaren" className="p-sec" aria-labelledby="h-ervaren">
            <h2 id="h-ervaren">Ervaren</h2>
            <p className="small muted" style={{ marginBottom: 16 }}>
              Deze onderdelen werken in het v15-prototype en worden stap voor stap overgezet. Wat je straks ziet, is altijd gelabeld: echte opname, reconstructie of ontwerp.
            </p>
            {[
              { icon: <Cube />, t: "Omgeving in 3D (CityFlow)", d: "Van de gemeente naar de straat en het gebouw, met officiële gebouwomtrekken.", fase: "Fase 3" },
              { icon: <Route />, t: "Binnen (Living View en RoomFlow)", d: "Rondlopen en kamers inrichten. Zonder plattegrond is de indeling een schatting, en dat staat erbij.", fase: "Fase 4 en 5" },
              { icon: <Sun />, t: "Zon en tuin", d: "Zonlicht per seizoen met de echte buurgebouwen.", fase: "Fase 5" },
            ].map((m) => (
              <div className="module" key={m.t}>
                <div style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 12 }}>
                  <span style={{ color: "var(--sage-ink)", width: 24, height: 24, display: "block" }}>{m.icon}</span>
                  <div><b>{m.t}</b><p className="small muted">{m.d}</p></div>
                </div>
                <span className="badge badge-plain">{m.fase}</span>
              </div>
            ))}
          </section>

          <section id="dossier" className="p-sec" aria-labelledby="h-dossier">
            <h2 id="h-dossier">Dossier</h2>
            {p.attention.length > 0 && (
              <>
                <h3 style={{ fontSize: "1.25rem", marginBottom: 12 }}>Aandachtspunten</h3>
                <ul className="list-plain">
                  {p.attention.map((a) => (
                    <li key={a.title} className="attn">
                      <StatusBadge status={a.status} />
                      <div>
                        <b>{a.title}</b>
                        <p className="small">{a.detail}</p>
                        {a.source && <p className="note" style={{ marginTop: 4 }}>Bron: {a.source.name}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {p.timeline.length > 0 && (
              <>
                <h3 style={{ fontSize: "1.25rem", margin: "28px 0 12px" }}>Verkoop</h3>
                <ol className="timeline">
                  {p.timeline.map((e) => (
                    <li key={e.label}><b className="small">{e.label}</b><span className="small num">{formatDate(e.at, true)}</span></li>
                  ))}
                </ol>
              </>
            )}
            {p.questions.length > 0 && (
              <>
                <h3 style={{ fontSize: "1.25rem", margin: "28px 0 12px" }}>Vraag dit na</h3>
                <ol className="small" style={{ paddingLeft: 20, display: "grid", gap: 6, margin: 0 }}>
                  {p.questions.map((q) => <li key={q}>{q}</li>)}
                </ol>
              </>
            )}
          </section>
        </div>

        <aside className="p-aside" aria-label="Acties">
          <div className="panel aside-card">
            <div>
              <span className="xs muted">{p.priceLabel}</span>
              <p style={{ font: "600 1.75rem/1.1 var(--serif)" }} className="num">{formatPrice(p)}</p>
            </div>
            <SaveButton id={p.id} variant="full" />
            <CompareButton id={p.id} variant="full" />
            {p.source.url ? (
              <a className="btn btn-primary" href={p.source.url} target="_blank" rel="noopener noreferrer">
                Bekijk de advertentie <External />
              </a>
            ) : (
              <p className="note">Geen oorspronkelijke advertentie: dit is een demowoning.</p>
            )}
          </div>
          <div className="panel aside-card">
            <p className="small" style={{ display: "flex", gap: 8, alignItems: "center" }}><span style={{ width: 20, height: 20, display: "block" }}><Doc /></span><b>Bron</b></p>
            <p className="small">{p.source.name}{p.agent ? ` · ${p.agent.role.toLowerCase()} ${p.agent.name}` : ""}</p>
            <p className="note">
              {p.origin === "listing"
                ? `Laatst gecontroleerd: ${formatDate(p.lastVerifiedOn)}. HOMEVERSE neemt geen foto's of teksten over uit de advertentie.`
                : "Demonstratie, gemaakt door HOMEVERSE. Er is geen eigenaar of makelaar bij betrokken."}
            </p>
          </div>
          <div className="panel aside-card">
            <p className="small" style={{ display: "flex", gap: 8, alignItems: "center" }}><span style={{ width: 20, height: 20, display: "block" }}><Users /></span><b>Jij beslist</b></p>
            <p className="note">HOMEVERSE geeft inzichten en vragen, geen eindoordeel over de woning.</p>
          </div>
        </aside>
      </div>
    </article>
  );
}
