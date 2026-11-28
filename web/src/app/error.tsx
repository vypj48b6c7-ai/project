"use client";
import Link from "next/link";

// Foutpagina: zegt eerlijk dat er iets misliep, zonder technische details aan de bezoeker te tonen.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap" style={{ maxWidth: 720 }}>
      <div className="page-head">
        <p className="eyebrow">Er liep iets mis</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>De woningen konden niet geladen worden</h1>
        <p>Dit ligt aan onze kant. Probeer het zo meteen opnieuw. Je bewaarde woningen en je huishouden op dit toestel zijn niet verloren.</p>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button type="button" className="btn btn-primary" onClick={reset}>Opnieuw proberen</button>
        <Link className="btn btn-secondary" href="/">Naar de startpagina</Link>
      </div>
    </div>
  );
}
