"use client";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import { type AgeRange, type Household, useHousehold, useSaved } from "@/lib/client-store";
import { supabaseBrowser } from "@/lib/supabase-browser";

// Houdt bewaarde woningen en het huishouden gelijk met het account (tabellen saved_properties
// en household_profiles, afgeschermd met Row Level Security). Zonder Supabase of zonder
// aanmelding doet dit onderdeel niets: dan blijft alles op het toestel.

type HouseholdRow = {
  adults: number;
  child_ages: string[];
  pets: { dog?: boolean; cat?: boolean };
  home_office: number;
  needs_step_free: boolean;
  priorities: string[];
};

const toRow = (h: Household, userId: string) => ({
  user_id: userId,
  adults: h.adults,
  child_ages: h.children,
  pets: h.pets,
  home_office: h.homeOffice,
  needs_step_free: h.needsStepFree,
  priorities: h.priorities,
  updated_at: new Date().toISOString(),
});

const fromRow = (r: HouseholdRow): Household => ({
  adults: r.adults,
  children: r.child_ages as AgeRange[],
  pets: { dog: !!r.pets?.dog, cat: !!r.pets?.cat },
  homeOffice: r.home_office,
  needsStepFree: r.needs_step_free,
  priorities: r.priorities ?? [],
});

export function AccountSync() {
  const sb = supabaseBrowser();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const saved = useSaved();
  const { household, setHousehold } = useHousehold();
  const remoteSaved = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  // Bij aanmelden: samenvoegen. Niets gaat verloren; toestel en account krijgen allebei alles.
  useEffect(() => {
    setReady(false);
    if (!sb || !session) return;
    const uid = session.user.id;
    let cancelled = false;
    (async () => {
      const { data: rows, error } = await sb.from("saved_properties").select("property_id");
      if (cancelled) return;
      if (error) { console.warn("Bewaarde woningen ophalen mislukt:", error.message); return; }
      const remote = new Set(rows.map((r) => r.property_id as string));
      const local = new Set(saved.ids);
      const toUpload = [...local].filter((id) => !remote.has(id));
      if (toUpload.length) {
        const { error: e } = await sb.from("saved_properties").upsert(toUpload.map((property_id) => ({ user_id: uid, property_id })));
        if (e) console.warn("Bewaarde woningen opslaan mislukt:", e.message);
        else toUpload.forEach((id) => remote.add(id));
      }
      remoteSaved.current = remote;
      [...remote].filter((id) => !local.has(id)).forEach((id) => saved.toggle(id));

      const { data: hh, error: he } = await sb.from("household_profiles").select("*").maybeSingle();
      if (cancelled) return;
      if (he) console.warn("Huishouden ophalen mislukt:", he.message);
      else if (hh && !household) setHousehold(fromRow(hh as HouseholdRow));
      else if (household) {
        const { error: e } = await sb.from("household_profiles").upsert(toRow(household, uid));
        if (e) console.warn("Huishouden opslaan mislukt:", e.message);
      }
      if (!cancelled) setReady(true);
    })();
    return () => { cancelled = true; };
    // Alleen bij een andere gebruiker opnieuw samenvoegen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sb, session?.user.id]);

  // Wijzigingen in bewaarde woningen doorsturen.
  useEffect(() => {
    if (!sb || !session || !ready) return;
    const uid = session.user.id;
    const remote = remoteSaved.current;
    const local = new Set(saved.ids);
    const add = [...local].filter((id) => !remote.has(id));
    const del = [...remote].filter((id) => !local.has(id));
    add.forEach((id) => remote.add(id));
    del.forEach((id) => remote.delete(id));
    if (add.length) sb.from("saved_properties").upsert(add.map((property_id) => ({ user_id: uid, property_id }))).then(({ error }) => { if (error) console.warn("Bewaren mislukt:", error.message); });
    if (del.length) sb.from("saved_properties").delete().in("property_id", del).then(({ error }) => { if (error) console.warn("Verwijderen mislukt:", error.message); });
  }, [sb, session, ready, saved.ids]);

  // Wijzigingen in het huishouden doorsturen; wissen op het toestel wist ook het account.
  const first = useRef(true);
  useEffect(() => {
    if (!sb || !session || !ready) { first.current = true; return; }
    if (first.current) { first.current = false; return; } // net samengevoegd, niets nieuws
    const uid = session.user.id;
    if (household) sb.from("household_profiles").upsert(toRow(household, uid)).then(({ error }) => { if (error) console.warn("Huishouden opslaan mislukt:", error.message); });
    else sb.from("household_profiles").delete().eq("user_id", uid).then(({ error }) => { if (error) console.warn("Huishouden wissen mislukt:", error.message); });
  }, [sb, session, ready, household]);

  return null;
}
