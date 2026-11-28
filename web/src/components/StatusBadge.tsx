import { STATUS_LABEL } from "@/lib/format";
import type { Fact, FactStatus } from "@/lib/types";

export function StatusBadge({ status, label, title }: { status: FactStatus | "risk"; label?: string; title?: string }) {
  const text = label ?? (status === "risk" ? "Risico" : STATUS_LABEL[status]);
  return <span className={`badge badge-${status}`} title={title}>{text}</span>;
}

/** Toont een waarde met haar status. Bevestigde waarden krijgen geen label, zodat de pagina rustig blijft;
 *  alles wat niet bevestigd is, wordt altijd gemarkeerd. */
export function FactValue<T>({ fact, unit = "", format }: { fact: Fact<T>; unit?: string; format?: (v: T) => string }) {
  const tip = [fact.source?.name, fact.checkedOn && `gecontroleerd ${fact.checkedOn}`, fact.note].filter(Boolean).join(" · ");
  if (fact.value == null) return <StatusBadge status="missing" title={fact.note} />;
  const text = `${format ? format(fact.value) : String(fact.value)}${unit}`;
  return (
    <>
      <span title={tip || undefined}>{text}</span>
      {fact.status !== "verified" && <StatusBadge status={fact.status} title={fact.note} />}
    </>
  );
}
