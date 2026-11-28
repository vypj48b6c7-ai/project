"use client";
import Link from "next/link";
import { useHousehold } from "@/lib/client-store";
import { basisLabel, checkFit, OUTCOME_LABEL, roomsNeeded } from "@/lib/fit";
import type { Property } from "@/lib/types";

const CHILD_LABEL = { "0-3": "0 tot 3 jaar", "4-11": "4 tot 11 jaar", "12-17": "12 tot 17 jaar", "18+": "18 jaar of ouder" } as const;

export function LivingFit({ p }: { p: Property }) {
  const { household } = useHousehold();

  if (!household) {
    return (
      <div className="callout">
        <p><b>Vertel kort wie er zou wonen.</b> Dan toetsen we deze woning aan jullie situatie: slaapkamers, thuiswerk, huisdieren en toegankelijkheid.</p>
        <p className="muted" style={{ marginTop: 8 }}>Je gegevens blijven op dit toestel. We vragen geen namen of geboortedata.</p>
        <Link className="btn btn-primary btn-sm" href={`/mijn?terug=/woning/${p.id}%23leven`} style={{ marginTop: 12 }}>Huishouden invullen</Link>
      </div>
    );
  }

  const checks = checkFit(p, household);
  const need = roomsNeeded(household);
  const summary = [
    `${household.adults} ${household.adults === 1 ? "volwassene" : "volwassenen"}`,
    ...household.children.map((c) => `kind ${CHILD_LABEL[c]}`),
    household.pets.dog && "hond",
    household.pets.cat && "kat",
    household.homeOffice > 0 && `${household.homeOffice} thuiswerkplek${household.homeOffice > 1 ? "ken" : ""}`,
  ].filter(Boolean);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <p className="small muted">
        Jouw huishouden: {summary.join(", ")}. Nodig: {need.rooms} {need.rooms === 1 ? "slaapkamer" : "slaapkamers"}.{" "}
        <Link className="link" href={`/mijn?terug=/woning/${p.id}%23leven`}>Aanpassen</Link>
      </p>
      <div className="fit">
        {checks.map((c) => (
          <div className="fit-row" key={c.question}>
            <span className={`fit-out fit-${c.outcome}`}>{OUTCOME_LABEL[c.outcome]}</span>
            <div>
              <b>{c.question}</b>
              <p className="small" style={{ marginTop: 2 }}>{c.reasoning}</p>
              <p className="note" style={{ marginTop: 6 }}>{basisLabel(c.basedOn)}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="note">
        Dit is geen oordeel over de woning. Het zijn de controles die je zelf zou doen, met de gegevens die we hebben. Jij beslist of het past.
      </p>
    </div>
  );
}
