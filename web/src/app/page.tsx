import Link from "next/link";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyIllustration } from "@/components/PropertyMedia";
import { SearchForm } from "@/components/SearchForm";
import { StatusBadge } from "@/components/StatusBadge";
import { Arrow } from "@/components/Icons";
import { coverage, getProperties } from "@/lib/repo";

// Woningen elke 5 minuten opnieuw ophalen, zodat de pagina niet op de bouwversie blijft hangen.
export const revalidate = 300;

export default async function Home() {
  const [koop, huur, cov] = await Promise.all([
    getProperties({ transaction: "koop" }),
    getProperties({ transaction: "huur", place: "Sint-Niklaas", priceMax: 900, sort: "prijs-op" }),
    coverage(),
  ]);

  const collections = [
    { label: "Huren onder €900", note: "Huurwoningen met een maandhuur tot €900", href: "/zoeken?transactie=huur&prijsMax=900" },
    { label: "Gezinswoningen", note: "Koopwoningen met drie of meer slaapkamers", href: "/zoeken?transactie=koop&slaapkamers=3" },
    { label: "Appartementen", note: "Om te huren of te kopen", href: "/zoeken?type=Appartement" },
    { label: "Met tuin", note: "Alleen woningen waar een tuin bevestigd is", href: "/zoeken?tuin=ja" },
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-grid">
            <div>
              <p className="eyebrow">Huren en kopen in België</p>
              <h1 style={{ marginTop: 16 }}>Ontdek waar je <em>echt</em> zou wonen.</h1>
              <p className="hero-lede">
                Zoek een woning en zie meteen wat er wonen betekent: de buurt, je dagelijkse verplaatsingen, de risico&apos;s en of het past bij jouw huishouden. Bij elk gegeven staat de bron.
              </p>
            </div>
            <figure className="hero-art" style={{ margin: 0 }}>
              <div className="media" style={{ aspectRatio: "5 / 4" }}><PropertyIllustration type="Rijwoning" /></div>
              <figcaption className="xs muted" style={{ padding: "10px 14px" }}>Illustratie. Echte woningfoto&apos;s tonen we alleen met toestemming van de eigenaar of makelaar.</figcaption>
            </figure>
          </div>
          <div className="hero-search"><SearchForm /></div>
        </div>
      </section>

      <section className="wrap" aria-labelledby="pijlers">
        <h2 id="pijlers" className="sr-only">Wat HOMEVERSE doet</h2>
        <div className="pillars">
          <div>
            <span className="pillar-n">01</span>
            <h3>Vind een woning</h3>
            <p>Huur en koop op één plek, met filters die je zoekopdracht onthouden terwijl je verder kijkt.</p>
          </div>
          <div>
            <span className="pillar-n">02</span>
            <h3>Ken de omgeving</h3>
            <p>Scholen, winkels, openbaar vervoer, geluid en overstromingsrisico uit officiële bronnen, met datum en bron.</p>
          </div>
          <div>
            <span className="pillar-n">03</span>
            <h3>Beleef het vóór je bezoek</h3>
            <p>Loop door de woning, richt kamers in en test of jouw huishouden er past. Jij beslist, niet een score.</p>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="verkopen">
        <div className="section-head">
          <div>
            <h2 id="verkopen">Openbare verkopen</h2>
            <p>Echte woningen van het notarisplatform, met een link naar de oorspronkelijke advertentie.</p>
          </div>
          <Link className="btn btn-secondary" href="/zoeken?transactie=koop">Alle koopwoningen <Arrow /></Link>
        </div>
        <div className="grid-cards">
          {koop.slice(0, 4).map((p) => <PropertyCard key={p.id} p={p} />)}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="huren">
        <div className="section-head">
          <div>
            <h2 id="huren">Huren in Sint-Niklaas tot €900</h2>
            <p>
              De demonstratiereis. <StatusBadge status="demo" label="Demowoningen" /> Er is nog geen echt huuraanbod gekoppeld; deze woningen tonen hoe zoeken, vergelijken en testen werken.
            </p>
          </div>
          <Link className="btn btn-secondary" href="/zoeken?transactie=huur&plaats=Sint-Niklaas&prijsMax=900">Bekijk de reis <Arrow /></Link>
        </div>
        <div className="grid-cards">
          {huur.map((p) => <PropertyCard key={p.id} p={p} />)}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="collecties">
        <div className="section-head">
          <div>
            <h2 id="collecties">Begin bij wat voor jou telt</h2>
            <p>Collecties op basis van echte kenmerken. Collecties zoals &ldquo;dicht bij scholen&rdquo; volgen zodra de buurtgegevens gekoppeld zijn.</p>
          </div>
        </div>
        <div className="collections">
          {collections.map((c) => (
            <Link key={c.href} href={c.href} className="coll">
              <b>{c.label}</b>
              <span>{c.note}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="eerlijk">
        <div className="honest">
          <div>
            <p className="eyebrow">Hoe we met gegevens omgaan</p>
            <h2 id="eerlijk" style={{ marginTop: 12, fontSize: "var(--fs-xl)" }}>Je ziet altijd wat zeker is, en wat niet.</h2>
            <p className="muted" style={{ marginTop: 16 }}>
              HOMEVERSE toont nu {cov.total} woningen: {cov.listings} echte openbare verkopen en {cov.demo} demowoningen. We beweren niet dat we het hele Belgische aanbod hebben.
            </p>
            <Link className="link small" href="/bronnen" style={{ display: "inline-block", marginTop: 16 }}>Bronnen en dekking</Link>
          </div>
          <ul>
            <li><StatusBadge status="verified" /><span>Uit de advertentie of een officiële bron, met de datum van controle.</span></li>
            <li><StatusBadge status="estimate" /><span>Berekend of afgeleid. We zeggen hoe.</span></li>
            <li><StatusBadge status="missing" /><span>Niet bekend. We vullen het niet in; je krijgt een vraag om na te gaan.</span></li>
            <li><StatusBadge status="demo" /><span>Demonstratie. Geen echt aanbod.</span></li>
          </ul>
        </div>
      </section>
    </>
  );
}
