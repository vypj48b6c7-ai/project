import Link from "next/link";
import { formatInt, formatPrice, placeLine } from "@/lib/format";
import type { Property } from "@/lib/types";
import { Area, Bed, Leaf } from "./Icons";
import { PropertyMedia } from "./PropertyMedia";
import { CompareButton, SaveButton } from "./SaveButtons";
import { StatusBadge } from "./StatusBadge";

export function PropertyCard({ p, layout = "grid", headingLevel = 3 }: { p: Property; layout?: "grid" | "row"; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const area = p.livingArea.value ?? null;
  return (
    <article className={`card ${layout === "row" ? "row-card" : ""}`}>
      <PropertyMedia p={p} />
      <div className="card-actions">
        <SaveButton id={p.id} />
        <CompareButton id={p.id} />
      </div>
      <div className="card-body">
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <span className="card-price num">{formatPrice(p)}</span>
          {p.price.status === "demo" && <StatusBadge status="demo" />}
          <span className="xs muted">{p.priceLabel}</span>
        </div>
        <H className="card-title" style={{ font: "inherit", fontWeight: 600 }}>
          <Link href={`/woning/${p.id}`}>{p.title}</Link>
        </H>
        <p className="card-place">{p.type} · {placeLine(p)}</p>
        <ul className="specs">
          <li><Bed /><b>{p.bedrooms.value ?? "?"}</b> {p.bedrooms.value === 1 ? "slaapkamer" : "slaapkamers"}</li>
          <li>
            <Area />
            {area ? <><b>{formatInt(area)}</b> m² wonen</> : p.plotArea.value ? <><b>{formatInt(p.plotArea.value)}</b> m² perceel</> : <>oppervlakte onbekend</>}
          </li>
          {p.epcLabel.value && <li><Leaf /> EPC <b>{p.epcLabel.value}</b></li>}
        </ul>
        <div className="card-foot">
          <span>{p.origin === "demo" ? "Demonstratie, geen echt aanbod" : `Bron: ${p.source.name}`}</span>
          <span>{p.origin === "demo" ? "" : `Gecontroleerd ${p.lastVerifiedOn.split("-").reverse().join("/")}`}</span>
        </div>
      </div>
    </article>
  );
}
