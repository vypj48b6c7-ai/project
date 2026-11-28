import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap" style={{ maxWidth: 720 }}>
      <div className="page-head">
        <p className="eyebrow">Niet gevonden</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>Deze pagina of woning bestaat niet (meer)</h1>
        <p>Een woning kan verkocht, verhuurd of uit de bron verwijderd zijn. Als je ze bewaard had, staat ze met een melding in je lijst.</p>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link className="btn btn-primary" href="/zoeken">Woningen ontdekken</Link>
        <Link className="btn btn-secondary" href="/bewaard">Bewaarde woningen</Link>
      </div>
    </div>
  );
}
