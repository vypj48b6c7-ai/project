import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <p style={{ font: "600 1.375rem/1 var(--serif)", letterSpacing: ".14em", color: "var(--text)" }}>HOMEVERSE</p>
            <p style={{ marginTop: 12, maxWidth: "30em" }}>
              Woningen in België, met wat wonen er echt betekent. Elk gegeven toont zijn bron en of het bevestigd, geschat of onbekend is. Jij beslist.
            </p>
          </div>
          <div>
            <h4>Zoeken</h4>
            <ul>
              <li><Link href="/zoeken?transactie=huur">Huren</Link></li>
              <li><Link href="/zoeken?transactie=koop">Kopen</Link></li>
              <li><Link href="/nieuwbouw">Nieuwbouw</Link></li>
            </ul>
          </div>
          <div>
            <h4>Jouw HOMEVERSE</h4>
            <ul>
              <li><Link href="/bewaard">Bewaarde woningen</Link></li>
              <li><Link href="/vergelijken">Vergelijken</Link></li>
              <li><Link href="/mijn">Huishouden en account</Link></li>
            </ul>
          </div>
          <div>
            <h4>Over de gegevens</h4>
            <ul>
              <li><Link href="/bronnen">Bronnen en dekking</Link></li>
              <li><Link href="/bronnen#privacy">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="ftr-base">
          <span>© 2026 HOMEVERSE · Prototype fase 1</span>
          <span>Kaartgegevens © OpenStreetMap-bijdragers · Adressen: Centraal Referentieadressenbestand</span>
        </div>
      </div>
    </footer>
  );
}
