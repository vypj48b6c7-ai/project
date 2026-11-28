import type { Metadata } from "next";
import { Suspense } from "react";
import { Account } from "./Account";
import { HouseholdForm } from "./HouseholdForm";

export const metadata: Metadata = { title: "Mijn HOMEVERSE" };

export default function MinePage() {
  return (
    <div className="wrap" style={{ maxWidth: 880 }}>
      <div className="page-head">
        <p className="eyebrow">Mijn HOMEVERSE</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>Wie zou er wonen?</h1>
        <p>Met deze gegevens toetst HOMEVERSE elke woning aan jullie situatie. Alles is vrijwillig. We vragen geen namen, geen geboortedata en geen inkomen.</p>
      </div>
      <div className="stack" style={{ gap: 32 }}>
        <Suspense fallback={null}><HouseholdForm /></Suspense>
        <Account />
      </div>
    </div>
  );
}
