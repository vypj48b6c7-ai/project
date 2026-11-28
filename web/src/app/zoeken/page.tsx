import type { Metadata } from "next";
import Link from "next/link";
import { ResultsFilters } from "@/components/ResultsFilters";
import { ResultsView } from "@/components/ResultsView";
import { parseFilters } from "@/lib/format";
import { getProperties } from "@/lib/repo";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseFilters(await searchParams);
  const what = f.transaction === "huur" ? "Huurwoningen" : f.transaction === "koop" ? "Koopwoningen" : "Woningen";
  return { title: `${what}${f.place ? ` in ${f.place}` : ""}` };
}

export default async function SearchPage({ searchParams }: Props) {
  const filters = parseFilters(await searchParams);
  const results = await getProperties(filters);
  const what = filters.transaction === "huur" ? "Huren" : filters.transaction === "koop" ? "Kopen" : "Ontdekken";
  const demoCount = results.filter((p) => p.origin === "demo").length;

  return (
    <div className="wrap">
      <div className="page-head" style={{ paddingBottom: 0 }}>
        <p className="eyebrow">{what}</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", marginTop: 8 }}>
          {filters.place ? `Woningen in ${filters.place}` : filters.transaction === "huur" ? "Woningen om te huren" : filters.transaction === "koop" ? "Woningen om te kopen" : "Alle woningen"}
        </h1>
      </div>
      <div className="results-bar">
        <ResultsFilters filters={filters} />
      </div>
      <p className="small muted" style={{ marginTop: 16 }} aria-live="polite">
        <b style={{ color: "var(--text)" }}>{results.length}</b> {results.length === 1 ? "woning" : "woningen"}
        {demoCount > 0 && `, waarvan ${demoCount} ${demoCount === 1 ? "demowoning" : "demowoningen"}`}
      </p>
      {results.length === 0 ? (
        <div className="empty" style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: "1.5rem" }}>Geen woningen gevonden</h2>
          <p>HOMEVERSE bevat nu een beperkt aanbod: 4 openbare verkopen en enkele demowoningen in Sint-Niklaas. Verruim je filters of bekijk alle woningen.</p>
          <Link className="btn btn-secondary" href="/zoeken">Alle woningen</Link>
        </div>
      ) : (
        <ResultsView properties={results} />
      )}
    </div>
  );
}
