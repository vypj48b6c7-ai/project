"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { Property } from "@/lib/types";
import { PropertyCard } from "./PropertyCard";

const PropertyMap = dynamic(() => import("./PropertyMap").then((m) => m.PropertyMap), {
  ssr: false,
  loading: () => <div className="map-fallback">Kaart laden…</div>,
});

export function ResultsView({ properties, children }: { properties: Property[]; children?: React.ReactNode }) {
  const [view, setView] = useState<"lijst" | "kaart">("lijst");
  return (
    <>
      <div className="view-toggle seg" role="group" aria-label="Weergave" style={{ marginTop: 16 }}>
        <button type="button" aria-pressed={view === "lijst"} onClick={() => setView("lijst")}>Lijst</button>
        <button type="button" aria-pressed={view === "kaart"} onClick={() => setView("kaart")}>Kaart</button>
      </div>
      <div className="results" data-view={view}>
        <div className="results-list">
          {children}
          {properties.map((p) => <PropertyCard key={p.id} p={p} layout="row" headingLevel={2} />)}
        </div>
        <div className="results-map">
          <PropertyMap properties={properties} />
        </div>
      </div>
    </>
  );
}
