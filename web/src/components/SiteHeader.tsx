"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Close, Heart, Logo, Menu, User } from "./Icons";
import { useSaved } from "@/lib/client-store";

const NAV = [
  { href: "/zoeken", label: "Ontdekken", match: (p: string, t: string | null) => p === "/zoeken" && !t },
  { href: "/zoeken?transactie=huur", label: "Huren", match: (p: string, t: string | null) => p === "/zoeken" && t === "huur" },
  { href: "/zoeken?transactie=koop", label: "Kopen", match: (p: string, t: string | null) => p === "/zoeken" && t === "koop" },
  { href: "/nieuwbouw", label: "Nieuwbouw", match: (p: string) => p === "/nieuwbouw" },
  { href: "/bewaard", label: "Bewaard", match: (p: string) => p.startsWith("/bewaard") || p.startsWith("/vergelijken") },
  { href: "/mijn", label: "Mijn HOMEVERSE", match: (p: string) => p.startsWith("/mijn") },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const t = useSearchParams().get("transactie");
  return (
    <>
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-current={n.match(path, t) ? "page" : undefined} onClick={onNavigate}>
          {n.label}
        </Link>
      ))}
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { ids } = useSaved();
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <Link href="/" className="brand" aria-label="HOMEVERSE, naar de startpagina">
          <Logo />
          <b>HOMEVERSE</b>
        </Link>
        <nav className="nav" aria-label="Hoofdmenu">
          <Suspense fallback={null}><NavLinks /></Suspense>
        </nav>
        <div className="hdr-actions">
          <Link href="/bewaard" className="icon-btn" aria-label={`Bewaarde woningen${ids.length ? `, ${ids.length}` : ""}`}>
            <Heart />
            {ids.length > 0 && <span className="count" aria-hidden="true">{ids.length}</span>}
          </Link>
          <Link href="/mijn" className="icon-btn" aria-label="Account en huishouden">
            <User />
          </Link>
          <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-controls="mnav" aria-label={open ? "Menu sluiten" : "Menu openen"} onClick={() => setOpen((o) => !o)}>
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>
      <nav id="mnav" className="mnav" data-open={open} aria-label="Hoofdmenu">
        <Suspense fallback={null}><NavLinks onNavigate={() => setOpen(false)} /></Suspense>
      </nav>
    </header>
  );
}
