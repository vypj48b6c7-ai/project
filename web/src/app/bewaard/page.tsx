import type { Metadata } from "next";
import { getProperties } from "@/lib/repo";
import { SavedList } from "./SavedList";

export const metadata: Metadata = { title: "Bewaarde woningen" };

// Woningen elke 5 minuten opnieuw ophalen, zodat de pagina niet op de bouwversie blijft hangen.
export const revalidate = 300;

export default async function SavedPage() {
  const all = await getProperties();
  return (
    <div className="wrap">
      <div className="page-head">
        <p className="eyebrow">Bewaard</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>Jouw woningen</h1>
        <p>Woningen die je bewaart, blijven op dit toestel. Met een account bewaar je ze op al je toestellen.</p>
      </div>
      <SavedList all={all} />
    </div>
  );
}
