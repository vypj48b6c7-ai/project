"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { filtersToQuery, PROPERTY_TYPES } from "@/lib/format";
import type { PropertyType, SearchFilters, Transaction } from "@/lib/types";
import { Search } from "./Icons";

const BUDGET: Record<Transaction, number[]> = {
  huur: [600, 700, 800, 900, 1000, 1250, 1500, 2000],
  koop: [200000, 250000, 300000, 350000, 400000, 500000, 750000],
};

export function SearchForm({ initial = {} }: { initial?: SearchFilters }) {
  const router = useRouter();
  const [f, setF] = useState<SearchFilters>({ transaction: "huur", ...initial });
  const [more, setMore] = useState(false);
  const t = f.transaction ?? "huur";
  const set = (patch: Partial<SearchFilters>) => setF((o) => ({ ...o, ...patch }));

  return (
    <form
      className="search"
      role="search"
      aria-label="Woningen zoeken"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/zoeken${filtersToQuery(f)}`);
      }}
    >
      <div className="seg" role="group" aria-label="Huren of kopen">
        {(["huur", "koop"] as Transaction[]).map((x) => (
          <button key={x} type="button" aria-pressed={t === x} onClick={() => set({ transaction: x, priceMax: undefined })}>
            {x === "huur" ? "Huren" : "Kopen"}
          </button>
        ))}
      </div>
      <div className="search-row">
        <label className="field">
          <span>Waar wil je wonen?</span>
          <input className="input" name="plaats" placeholder="Gemeente, postcode of straat" value={f.place ?? ""} onChange={(e) => set({ place: e.target.value || undefined })} autoComplete="off" />
        </label>
        <label className="field">
          <span>Type</span>
          <select className="select" value={f.type ?? ""} onChange={(e) => set({ type: (e.target.value || undefined) as PropertyType | undefined })}>
            <option value="">Alle types</option>
            {PROPERTY_TYPES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label className="field">
          <span>{t === "huur" ? "Maximale huur" : "Maximale prijs"}</span>
          <select className="select" value={f.priceMax ?? ""} onChange={(e) => set({ priceMax: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">Geen maximum</option>
            {BUDGET[t].map((n) => (
              <option key={n} value={n}>{new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n)}{t === "huur" ? " / maand" : ""}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Slaapkamers</span>
          <select className="select" value={f.bedroomsMin ?? ""} onChange={(e) => set({ bedroomsMin: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">Om het even</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit"><Search /> Zoeken</button>
      </div>
      <div className="search-more">
        <button type="button" className="btn btn-ghost btn-sm" aria-expanded={more} onClick={() => setMore((m) => !m)}>
          {more ? "Minder filters" : "Meer filters"}
        </button>
        {more && (
          <>
            <label className="field" style={{ minWidth: 160 }}>
              <span>Minimale woonoppervlakte</span>
              <select className="select" value={f.areaMin ?? ""} onChange={(e) => set({ areaMin: e.target.value ? Number(e.target.value) : undefined })}>
                <option value="">Om het even</option>
                {[50, 75, 100, 150].map((n) => <option key={n} value={n}>{n} m²</option>)}
              </select>
            </label>
            <label className="chip">
              <input type="checkbox" checked={!!f.garden} onChange={(e) => set({ garden: e.target.checked || undefined })} /> Met tuin
            </label>
          </>
        )}
      </div>
    </form>
  );
}
