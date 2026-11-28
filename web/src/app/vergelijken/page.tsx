import type { Metadata } from "next";
import { getProperties, getPropertiesByIds } from "@/lib/repo";
import { CompareView } from "./CompareView";

export const metadata: Metadata = { title: "Vergelijken" };

type Props = { searchParams: Promise<{ ids?: string }> };

export default async function ComparePage({ searchParams }: Props) {
  const ids = ((await searchParams).ids ?? "").split(",").filter(Boolean).slice(0, 4);
  const [chosen, all] = await Promise.all([getPropertiesByIds(ids), getProperties()]);
  return (
    <div className="wrap">
      <div className="page-head">
        <p className="eyebrow">Vergelijken</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>Naast elkaar</h1>
        <p>Zet tot vier woningen naast elkaar. Kies zelf wat voor jou telt; we tonen hoe elke weging berekend wordt. Ontbrekende gegevens tellen niet mee, en dat zie je.</p>
      </div>
      <CompareView initial={chosen} all={all} />
    </div>
  );
}
