"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { filtersToQuery, PROPERTY_TYPES } from "@/lib/format";
import type { PropertyType, SearchFilters } from "@/lib/types";

// Filters op de resultatenpagina. Elke wijziging past de url aan (deelbaar, terugknop werkt).
export function ResultsFilters({ filters }: { filters: SearchFilters }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [place, setPlace] = useState(filters.place ?? "");
  useEffect(() => setPlace(filters.place ?? ""), [filters.place]);

  const go = (patch: Partial<SearchFilters>) =>
    start(() => router.replace(`${path}${filtersToQuery({ ...filters, ...patch })}`, { scroll: false }));
  const t = filters.transaction;

  return (
    <form className="filters" aria-label="Filters" aria-busy={pending} onSubmit={(e) => { e.preventDefault(); go({ place: place.trim() || undefined }); }}>
      <label className="field" style={{ minWidth: 200 }}>
        <span>Plaats</span>
        <input className="input" value={place} placeholder="Gemeente of postcode" onChange={(e) => setPlace(e.target.value)} onBlur={() => place !== (filters.place ?? "") && go({ place: place.trim() || undefined })} />
      </label>
      <label className="field">
        <span>Huren of kopen</span>
        <select className="select" value={t ?? ""} onChange={(e) => go({ transaction: (e.target.value || undefined) as SearchFilters["transaction"], priceMax: undefined, priceMin: undefined })}>
          <option value="">Beide</option>
          <option value="huur">Huren</option>
          <option value="koop">Kopen</option>
        </select>
      </label>
      <label className="field">
        <span>Type</span>
        <select className="select" value={filters.type ?? ""} onChange={(e) => go({ type: (e.target.value || undefined) as PropertyType | undefined })}>
          <option value="">Alle types</option>
          {PROPERTY_TYPES.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Max. {t === "koop" ? "prijs" : t === "huur" ? "huur" : "prijs"} (€)</span>
        <input className="input num" inputMode="numeric" defaultValue={filters.priceMax ?? ""} key={`pm-${filters.priceMax}`} placeholder="Geen" onBlur={(e) => { const n = Number(e.target.value.replace(/\D/g, "")); go({ priceMax: n > 0 ? n : undefined }); }} />
      </label>
      <label className="field">
        <span>Slaapkamers</span>
        <select className="select" value={filters.bedroomsMin ?? ""} onChange={(e) => go({ bedroomsMin: e.target.value ? Number(e.target.value) : undefined })}>
          <option value="">Om het even</option>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
        </select>
      </label>
      <label className="field">
        <span>Sorteren</span>
        <select className="select" value={filters.sort ?? "relevant"} onChange={(e) => go({ sort: e.target.value as SearchFilters["sort"] })}>
          <option value="relevant">Relevantie</option>
          <option value="prijs-op">Prijs oplopend</option>
          <option value="prijs-af">Prijs aflopend</option>
          <option value="nieuw">Laatst gecontroleerd</option>
        </select>
      </label>
      <label className="chip" style={{ alignSelf: "end" }}>
        <input type="checkbox" checked={!!filters.garden} onChange={(e) => go({ garden: e.target.checked || undefined })} /> Tuin
      </label>
      <button type="submit" className="sr-only">Toepassen</button>
    </form>
  );
}
