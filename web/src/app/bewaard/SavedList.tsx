"use client";
import Link from "next/link";
import { PropertyCard } from "@/components/PropertyCard";
import { useCompare, useSaved } from "@/lib/client-store";
import type { Property } from "@/lib/types";

export function SavedList({ all }: { all: Property[] }) {
  const { ids } = useSaved();
  const compare = useCompare();
  const saved = ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Property => Boolean(p));
  const gone = ids.length - saved.length;

  if (saved.length === 0) {
    return (
      <div className="empty">
        <h2 style={{ fontSize: "1.5rem" }}>Nog niets bewaard</h2>
        <p>Tik op het hartje bij een woning om ze hier terug te vinden.</p>
        <Link className="btn btn-primary" href="/zoeken">Woningen ontdekken</Link>
      </div>
    );
  }

  return (
    <div className="stack">
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <p className="small muted">{saved.length} bewaard{compare.ids.length > 0 ? ` · ${compare.ids.length} gekozen om te vergelijken` : ""}</p>
        {compare.ids.length >= 2 && <Link className="btn btn-primary btn-sm" href={`/vergelijken?ids=${compare.ids.join(",")}`}>Vergelijk de gekozen woningen</Link>}
      </div>
      {gone > 0 && <p className="callout">{gone} bewaarde {gone === 1 ? "woning is" : "woningen zijn"} niet meer beschikbaar in HOMEVERSE.</p>}
      <div className="grid-cards">{saved.map((p) => <PropertyCard key={p.id} p={p} headingLevel={2} />)}</div>
    </div>
  );
}
