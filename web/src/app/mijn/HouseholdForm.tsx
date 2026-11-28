"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { type AgeRange, DEFAULT_HOUSEHOLD, type Household, useHousehold } from "@/lib/client-store";

const AGES: { v: AgeRange; l: string }[] = [
  { v: "0-3", l: "0 tot 3 jaar" },
  { v: "4-11", l: "4 tot 11 jaar" },
  { v: "12-17", l: "12 tot 17 jaar" },
  { v: "18+", l: "18 jaar of ouder" },
];

export function HouseholdForm() {
  const { household, setHousehold, clear } = useHousehold();
  const [h, setH] = useState<Household>(household ?? DEFAULT_HOUSEHOLD);
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const back = useSearchParams().get("terug");
  useEffect(() => { if (household) setH(household); }, [household]);

  const set = (patch: Partial<Household>) => { setSaved(false); setH((o) => ({ ...o, ...patch })); };
  const safeBack = back && back.startsWith("/woning/") ? back : null; // alleen interne terugweg

  return (
    <form
      className="panel"
      style={{ padding: 28 }}
      onSubmit={(e) => {
        e.preventDefault();
        setHousehold(h);
        setSaved(true);
        if (safeBack) router.push(safeBack);
      }}
    >
      <h2 style={{ fontSize: "1.75rem" }}>Huishouden</h2>
      <div className="form-grid" style={{ marginTop: 20 }}>
        <label className="field">
          <span>Volwassenen</span>
          <select className="select" value={h.adults} onChange={(e) => set({ adults: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Thuiswerkplekken met eigen kamer</span>
          <select className="select" value={h.homeOffice} onChange={(e) => set({ homeOffice: Number(e.target.value) })}>
            {[0, 1, 2].map((n) => <option key={n} value={n}>{n === 0 ? "Geen" : n}</option>)}
          </select>
        </label>
      </div>

      <fieldset style={{ border: 0, padding: 0, margin: "24px 0 0" }}>
        <legend className="small" style={{ fontWeight: 600, marginBottom: 8 }}>Kinderen (leeftijdsgroep)</legend>
        <div className="checks">
          {h.children.map((c, i) => (
            <span key={i} className="chip">
              {AGES.find((a) => a.v === c)?.l}
              <button type="button" className="btn btn-ghost btn-sm" style={{ minHeight: 28, padding: "0 6px" }} aria-label={`Kind van ${AGES.find((a) => a.v === c)?.l} verwijderen`} onClick={() => set({ children: h.children.filter((_, j) => j !== i) })}>×</button>
            </span>
          ))}
          <select className="select" style={{ width: "auto", minHeight: 40 }} value="" aria-label="Kind toevoegen" onChange={(e) => e.target.value && set({ children: [...h.children, e.target.value as AgeRange].slice(0, 8) })}>
            <option value="">+ Kind toevoegen</option>
            {AGES.map((a) => <option key={a.v} value={a.v}>{a.l}</option>)}
          </select>
        </div>
      </fieldset>

      <fieldset style={{ border: 0, padding: 0, margin: "24px 0 0" }}>
        <legend className="small" style={{ fontWeight: 600, marginBottom: 8 }}>Verder</legend>
        <div className="checks">
          <label className="chip"><input type="checkbox" checked={h.pets.dog} onChange={(e) => set({ pets: { ...h.pets, dog: e.target.checked } })} /> Hond</label>
          <label className="chip"><input type="checkbox" checked={h.pets.cat} onChange={(e) => set({ pets: { ...h.pets, cat: e.target.checked } })} /> Kat</label>
          <label className="chip"><input type="checkbox" checked={h.needsStepFree} onChange={(e) => set({ needsStepFree: e.target.checked })} /> Wonen zonder trappen nodig</label>
        </div>
      </fieldset>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginTop: 28 }}>
        <button className="btn btn-primary" type="submit">{safeBack ? "Bewaren en terug naar de woning" : "Bewaren"}</button>
        {household && <button className="btn btn-ghost" type="button" onClick={() => { clear(); setH(DEFAULT_HOUSEHOLD); }}>Gegevens wissen</button>}
        <span className="small muted" role="status">{saved ? "Bewaard op dit toestel." : ""}</span>
      </div>
      <p className="note" style={{ marginTop: 16 }}>Deze gegevens blijven op dit toestel. Ze worden niet gedeeld of verkocht.</p>
    </form>
  );
}
