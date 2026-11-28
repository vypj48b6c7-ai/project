"use client";
import { useCompare, useSaved } from "@/lib/client-store";
import { Compare, Heart } from "./Icons";

export function SaveButton({ id, variant = "round" }: { id: string; variant?: "round" | "full" }) {
  const { has, toggle } = useSaved();
  const on = has(id);
  if (variant === "full") {
    return (
      <button type="button" className="btn btn-secondary" aria-pressed={on} onClick={() => toggle(id)}>
        <Heart /> {on ? "Bewaard" : "Bewaren"}
      </button>
    );
  }
  return (
    <button type="button" className="round" aria-pressed={on} aria-label={on ? "Niet meer bewaren" : "Bewaren"} onClick={() => toggle(id)}>
      <Heart />
    </button>
  );
}

export function CompareButton({ id, variant = "round" }: { id: string; variant?: "round" | "full" }) {
  const { has, toggle, full } = useCompare();
  const on = has(id);
  const disabled = !on && full;
  const label = on ? "Uit vergelijking halen" : disabled ? "Vergelijking is vol (max. 4)" : "Vergelijken";
  if (variant === "full") {
    return (
      <button type="button" className="btn btn-secondary" aria-pressed={on} disabled={disabled} title={disabled ? label : undefined} onClick={() => toggle(id)}>
        <Compare /> {on ? "In vergelijking" : "Vergelijken"}
      </button>
    );
  }
  return (
    <button type="button" className="round" aria-pressed={on} aria-label={label} title={label} disabled={disabled} onClick={() => toggle(id)}>
      <Compare />
    </button>
  );
}
