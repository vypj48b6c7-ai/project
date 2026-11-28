"use client";
import type { Property } from "./types";

// Adres → positie via de officiële geolocatiedienst van Digitaal Vlaanderen (zelfde dienst als v15).
// Werkt alleen voor Vlaamse adressen; voor Brussel en Wallonië volgt een andere bron.
// Resultaten worden per sessie bewaard, zodat de dienst niet onnodig belast wordt.

export interface GeoResult {
  coords: [number, number];
  precision: "adres" | "straat" | "gemeente";
  source: string;
}

const KEY = "hv.geo.";

export async function geocode(p: Property, signal?: AbortSignal): Promise<GeoResult | null> {
  const l = p.location;
  const q = l.street ? `${l.street} ${l.number ?? ""}, ${l.postalCode} ${l.municipality}` : `${l.postalCode} ${l.municipality}`;
  try {
    const hit = sessionStorage.getItem(KEY + q);
    if (hit) return JSON.parse(hit) as GeoResult;
  } catch { /* geen sessie-opslag */ }

  const url = `https://geo.api.vlaanderen.be/geolocation/v4/Location?q=${encodeURIComponent(q)}&c=1`;
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(`Geolocatiedienst antwoordde ${r.status}`);
  const j = (await r.json()) as { LocationResult?: { Location?: { Lat_WGS84: number; Lon_WGS84: number } }[] };
  const loc = j.LocationResult?.[0]?.Location;
  if (!loc) return null;
  const res: GeoResult = {
    coords: [loc.Lat_WGS84, loc.Lon_WGS84],
    precision: l.street && l.number ? "adres" : l.street ? "straat" : "gemeente",
    source: "Geolocatiedienst Digitaal Vlaanderen",
  };
  try { sessionStorage.setItem(KEY + q, JSON.stringify(res)); } catch { /* niet bewaren is geen fout */ }
  return res;
}
