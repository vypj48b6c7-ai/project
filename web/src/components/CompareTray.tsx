"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COMPARE_MAX, useCompare } from "@/lib/client-store";

export function CompareTray() {
  const { ids, clear } = useCompare();
  const path = usePathname();
  if (ids.length === 0 || path.startsWith("/vergelijken")) return null;
  return (
    <div className="tray" role="region" aria-label="Vergelijking">
      <span>{ids.length}/{COMPARE_MAX} gekozen</span>
      <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>Wissen</button>
      {ids.length < 2 ? (
        <span className="xs" style={{ paddingRight: 12, opacity: 0.8 }}>Kies er nog één</span>
      ) : (
        <Link className="btn btn-secondary btn-sm" href={`/vergelijken?ids=${ids.join(",")}`}>Vergelijk</Link>
      )}
    </div>
  );
}
