"use client";
import { useCallback, useSyncExternalStore } from "react";

// Kleine opslag op het toestel voor bewaarde woningen, de vergelijkingslijst en het huishouden.
// Elke toegang tot localStorage zit in try/catch: in een privévenster of bij geblokkeerde opslag
// werkt de app gewoon verder, alleen zonder te onthouden.

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();
const cache = new Map<string, unknown>();

function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) value = JSON.parse(raw) as T;
  } catch {
    /* geen opslag beschikbaar: we gebruiken de standaardwaarde */
  }
  cache.set(key, value);
  return value;
}

function write<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* opslag vol of geblokkeerd: waarde blijft wel in deze sessie */
  }
  listeners.get(key)?.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key || !listeners.has(e.key)) return;
    cache.delete(e.key);
    listeners.get(e.key)?.forEach((l) => l());
  });
}

function useStored<T>(key: string, fallback: T): [T, (v: T | ((old: T) => T)) => void] {
  const subscribe = useCallback(
    (l: Listener) => {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key)!.add(l);
      return () => listeners.get(key)?.delete(l);
    },
    [key],
  );
  const value = useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);
  const set = useCallback(
    (v: T | ((old: T) => T)) => write(key, typeof v === "function" ? (v as (o: T) => T)(read(key, fallback)) : v),
    [key, fallback],
  );
  return [value, set];
}

const EMPTY: string[] = [];

export function useSaved() {
  const [ids, setIds] = useStored<string[]>("hv.saved", EMPTY);
  const toggle = useCallback((id: string) => setIds((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])), [setIds]);
  return { ids, has: (id: string) => ids.includes(id), toggle };
}

export const COMPARE_MAX = 4;

export function useCompare() {
  const [ids, setIds] = useStored<string[]>("hv.compare", EMPTY);
  const toggle = useCallback(
    (id: string) => setIds((o) => (o.includes(id) ? o.filter((x) => x !== id) : o.length >= COMPARE_MAX ? o : [...o, id])),
    [setIds],
  );
  const clear = useCallback(() => setIds([]), [setIds]);
  return { ids, has: (id: string) => ids.includes(id), toggle, clear, full: ids.length >= COMPARE_MAX };
}

// Huishouden: alleen wat nodig is voor de simulatie. Geen namen, geen geboortedata (masterprompt deel 15).
export type AgeRange = "0-3" | "4-11" | "12-17" | "18+";
export interface Household {
  adults: number;
  children: AgeRange[];
  pets: { dog: boolean; cat: boolean };
  homeOffice: number;
  needsStepFree: boolean;
  priorities: string[];
}

export const DEFAULT_HOUSEHOLD: Household = {
  adults: 2,
  children: [],
  pets: { dog: false, cat: false },
  homeOffice: 0,
  needsStepFree: false,
  priorities: [],
};

export function useHousehold() {
  const [h, setH] = useStored<Household | null>("hv.household", null);
  return { household: h, setHousehold: setH, clear: () => setH(null) };
}
