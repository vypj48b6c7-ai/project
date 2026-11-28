"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FactValue, StatusBadge } from "@/components/StatusBadge";
import { useCompare } from "@/lib/client-store";
import { formatInt, formatPrice, placeLine } from "@/lib/format";
import type { Fact, Property } from "@/lib/types";

type Crit = { key: string; label: string; get: (p: Property) => Fact<number>; better: "hoger" | "lager"; unit: string };

const CRITERIA: Crit[] = [
  { key: "prijs", label: "Prijs", get: (p) => p.price, better: "lager", unit: "" },
  { key: "slpk", label: "Slaapkamers", get: (p) => p.bedrooms, better: "hoger", unit: "" },
  { key: "opp", label: "Woonoppervlakte", get: (p) => p.livingArea, better: "hoger", unit: " m²" },
  { key: "perceel", label: "Perceel", get: (p) => p.plotArea, better: "hoger", unit: " m²" },
  { key: "energie", label: "Energieverbruik", get: (p) => p.epcKwh, better: "lager", unit: " kWh/m²" },
];

const WEIGHT_LABEL = ["Telt niet", "Een beetje", "Belangrijk", "Heel belangrijk"];

// Per criterium: de beste woning krijgt 1, de slechtste 0, de rest lineair daartussen.
// Woningen zonder waarde voor een criterium worden op dat criterium niet beoordeeld.
function scores(list: Property[], weights: Record<string, number>) {
  return list.map((p) => {
    let sum = 0;
    let wsum = 0;
    const parts: { label: string; s: number; w: number }[] = [];
    const missing: string[] = [];
    for (const c of CRITERIA) {
      const w = weights[c.key] ?? 0;
      if (!w) continue;
      const vals = list.map((x) => c.get(x).value).filter((v): v is number => v != null);
      const v = c.get(p).value;
      if (v == null || vals.length < 2) { missing.push(c.label); continue; }
      const lo = Math.min(...vals), hi = Math.max(...vals);
      const s = hi === lo ? 1 : c.better === "hoger" ? (v - lo) / (hi - lo) : (hi - v) / (hi - lo);
      parts.push({ label: c.label, s, w });
      sum += s * w;
      wsum += w;
    }
    return { id: p.id, total: wsum ? Math.round((sum / wsum) * 100) : null, parts, missing };
  });
}

export function CompareView({ initial, all }: { initial: Property[]; all: Property[] }) {
  const compare = useCompare();
  // Zonder ids in de url: neem de keuze van dit toestel.
  const [list, setList] = useState(initial);
  useEffect(() => {
    if (initial.length === 0 && compare.ids.length) setList(compare.ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Property => Boolean(p)));
  }, [initial.length, compare.ids, all]);

  const [weights, setWeights] = useState<Record<string, number>>({ prijs: 2, slpk: 2, opp: 1, perceel: 0, energie: 1 });
  const result = useMemo(() => scores(list, weights), [list, weights]);
  const mixed = list.some((p) => p.transaction === "huur") && list.some((p) => p.transaction === "koop");

  if (list.length < 2) {
    return (
      <div className="empty">
        <h2 style={{ fontSize: "1.5rem" }}>Kies minstens twee woningen</h2>
        <p>Gebruik de vergelijkknop bij een woning. Je kunt er tot vier kiezen.</p>
        <Link className="btn btn-primary" href="/zoeken">Woningen ontdekken</Link>
      </div>
    );
  }

  return (
    <div className="stack">
      {mixed && <p className="callout">Je vergelijkt huur- en koopwoningen. De prijs is dan niet te vergelijken; zet &ldquo;Prijs&rdquo; op &ldquo;Telt niet&rdquo;.</p>}

      <div className="cmp-wrap">
        <table className="cmp">
          <caption className="sr-only">Vergelijking van {list.length} woningen</caption>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Kenmerk</span></th>
              {list.map((p) => (
                <th key={p.id} scope="col">
                  <Link href={`/woning/${p.id}`} style={{ textDecoration: "none" }}>{p.location.street ? `${p.location.street} ${p.location.number ?? ""}` : p.title}</Link>
                  <div className="xs muted" style={{ font: "400 13px var(--sans)", marginTop: 4 }}>{placeLine(p)}{p.origin === "demo" ? " · demo" : ""}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Prijs</th>{list.map((p) => <td key={p.id} className="num">{formatPrice(p)}{p.price.status !== "verified" && <StatusBadge status={p.price.status} />}</td>)}</tr>
            <tr><th scope="row">Type</th>{list.map((p) => <td key={p.id}>{p.type}</td>)}</tr>
            {CRITERIA.slice(1).map((c) => (
              <tr key={c.key}><th scope="row">{c.label}</th>{list.map((p) => <td key={p.id}><FactValue fact={c.get(p)} unit={c.unit} format={(v) => formatInt(v)} /></td>)}</tr>
            ))}
            <tr><th scope="row">EPC-label</th>{list.map((p) => <td key={p.id}><FactValue fact={p.epcLabel} /></td>)}</tr>
            <tr><th scope="row">Tuin</th>{list.map((p) => <td key={p.id}><FactValue fact={p.garden} format={(v) => (v ? "Ja" : "Nee")} /></td>)}</tr>
            <tr><th scope="row">Aandachtspunten</th>{list.map((p) => <td key={p.id}>{p.attention.filter((a) => a.status !== "demo").map((a) => a.title).join(", ") || "Geen vermeld"}</td>)}</tr>
            <tr>
              <th scope="row">Jouw weging</th>
              {list.map((p) => {
                const r = result.find((x) => x.id === p.id)!;
                return (
                  <td key={p.id}>
                    <b style={{ font: "600 1.5rem var(--serif)" }}>{r.total ?? "–"}</b>{r.total != null && <span className="xs muted"> / 100</span>}
                    <div className="note" style={{ marginTop: 4 }}>
                      {r.parts.map((x) => `${x.label} ${Math.round(x.s * 100)}`).join(" · ")}
                      {r.missing.length > 0 && <><br />Niet beoordeeld: {r.missing.join(", ").toLowerCase()} (onbekend)</>}
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>

      <section className="panel" style={{ padding: 24 }} aria-labelledby="weging">
        <h2 id="weging" style={{ fontSize: "1.5rem" }}>Wat telt voor jou?</h2>
        <div className="form-grid" style={{ marginTop: 16 }}>
          {CRITERIA.map((c) => (
            <label className="field" key={c.key}>
              <span>{c.label} ({c.better} is beter)</span>
              <select className="select" value={weights[c.key] ?? 0} onChange={(e) => setWeights((w) => ({ ...w, [c.key]: Number(e.target.value) }))}>
                {WEIGHT_LABEL.map((l, i) => <option key={l} value={i}>{l}</option>)}
              </select>
            </label>
          ))}
        </div>
        <p className="note" style={{ marginTop: 16 }}>
          Zo wordt de weging berekend: per criterium krijgt de beste woning in deze vergelijking 100 en de minst goede 0; de rest ligt daartussen. Die cijfers worden gemiddeld volgens jouw gewichten. Een criterium zonder gegevens telt voor die woning niet mee. Het cijfer zegt alleen iets over deze vergelijking, niet over de woning op zich.
        </p>
      </section>
    </div>
  );
}
