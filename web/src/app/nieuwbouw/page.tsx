import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Nieuwbouw" };

export default function NewBuildPage() {
  return (
    <div className="wrap" style={{ maxWidth: 880 }}>
      <div className="page-head">
        <p className="eyebrow">Nieuwbouw</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>Nieuwbouwprojecten</h1>
        <p>
          Bij nieuwbouw heeft de ontwikkelaar vaak al plannen en 3D-modellen. Dat maakt een volledige rondleiding vóór de bouw mogelijk. Daarom is nieuwbouw de eerste markt voor Living View 360°.
        </p>
      </div>
      <div className="empty">
        <h2 style={{ fontSize: "1.5rem" }}>Nog geen projecten gekoppeld</h2>
        <p>We tonen hier alleen projecten van ontwikkelaars met wie we een akkoord hebben over plannen en beelden.</p>
        <Link className="btn btn-secondary" href="/zoeken">Bekijk het huidige aanbod</Link>
      </div>
    </div>
  );
}
