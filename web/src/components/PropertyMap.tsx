"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MLMap, Marker } from "maplibre-gl";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { geocode, type GeoResult } from "@/lib/geocode";
import type { Property } from "@/lib/types";

// Kaart als hulpmiddel bij het zoeken, niet als merkbeeld: gedempte NGI-kaart, prijslabels,
// en woningen die elkaar overlappen worden gegroepeerd. Posities worden nooit verzonnen:
// zonder gekende positie verschijnt een woning niet op de kaart en zegt de kaart dat ook.

const BELGIUM: [number, number, number, number] = [2.5, 49.5, 6.4, 51.55];
const short = (n: number, huur: boolean) =>
  huur ? `€ ${n}` : n >= 1_000_000 ? `€ ${(n / 1_000_000).toFixed(1).replace(".", ",")} mln` : `€ ${Math.round(n / 1000)}k`;

type Placed = { p: Property; coords: [number, number]; precision: string };

export function PropertyMap({ properties, single = false, height }: { properties: Property[]; single?: boolean; height?: number }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const [geo, setGeo] = useState<Record<string, GeoResult | null>>({});
  const [failed, setFailed] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Woningen zonder positie opzoeken (alleen met straat of op gemeenteniveau voor één woning).
  useEffect(() => {
    const ctl = new AbortController();
    const todo = properties.filter((p) => !p.location.coords && !(p.id in geo) && (p.location.street || single));
    todo.forEach((p) =>
      geocode(p, ctl.signal)
        .then((g) => setGeo((o) => ({ ...o, [p.id]: g })))
        .catch((e) => { if (e.name !== "AbortError") setGeo((o) => ({ ...o, [p.id]: null })); }),
    );
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [properties, single]);

  const placed: Placed[] = useMemo(
    () =>
      properties.flatMap((p) => {
        if (p.location.coords) return [{ p, coords: p.location.coords, precision: p.location.precision }];
        const g = geo[p.id];
        return g ? [{ p, coords: g.coords, precision: g.precision }] : [];
      }),
    [properties, geo],
  );
  const unplaced = properties.length - placed.length;

  // Kaart één keer aanmaken
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ml = await import("maplibre-gl");
        if (cancelled || !box.current) return;
        const map = new ml.Map({
          container: box.current,
          bounds: BELGIUM,
          attributionControl: { compact: true },
          style: {
            version: 8,
            sources: {
              ngi: { type: "raster", tiles: ["https://cartoweb.wmts.ngi.be/1.0.0/topo/default/3857/{z}/{y}/{x}.png"], tileSize: 256, maxzoom: 17, attribution: "© NGI/IGN Cartoweb" },
            },
            layers: [
              { id: "bg", type: "background", paint: { "background-color": "#eceae4" } },
              { id: "ngi", type: "raster", source: "ngi", paint: { "raster-saturation": -0.75, "raster-contrast": -0.15, "raster-brightness-min": 0.08 } },
            ],
          },
        });
        map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        map.on("load", () => !cancelled && setReady(true));
        map.on("moveend", () => draw());
        mapRef.current = map;
      } catch {
        setFailed("De kaart kon niet laden. De lijst werkt gewoon verder.");
      }
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Markers tekenen en overlappende woningen groeperen (op schermafstand).
  const placedRef = useRef(placed);
  placedRef.current = placed;
  async function draw() {
    const map = mapRef.current;
    if (!map) return;
    const ml = await import("maplibre-gl");
    markers.current.forEach((m) => m.remove());
    markers.current = [];
    const groups: { pts: Placed[]; x: number; y: number }[] = [];
    for (const pl of placedRef.current) {
      const pt = map.project([pl.coords[1], pl.coords[0]]);
      const g = groups.find((g) => Math.hypot(g.x - pt.x, g.y - pt.y) < 56);
      if (g) g.pts.push(pl);
      else groups.push({ pts: [pl], x: pt.x, y: pt.y });
    }
    for (const g of groups) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pin";
      if (g.pts.length === 1) {
        const { p, precision } = g.pts[0];
        el.textContent = p.price.value != null ? short(p.price.value, p.transaction === "huur") : "Prijs?";
        el.dataset.precision = precision;
        el.setAttribute("aria-label", `${p.title}, ${el.textContent}${precision !== "adres" ? ", positie bij benadering" : ""}`);
        el.onclick = () => router.push(`/woning/${p.id}`);
        if (single) el.dataset.active = "true";
      } else {
        el.textContent = `${g.pts.length} woningen`;
        el.setAttribute("aria-label", `${g.pts.length} woningen, inzoomen`);
        el.onclick = () => {
          const lats = g.pts.map((x) => x.coords[0]);
          const lons = g.pts.map((x) => x.coords[1]);
          map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 120, maxZoom: 16, duration: 600 });
        };
      }
      const anchor = g.pts[0].coords;
      markers.current.push(new ml.Marker({ element: el }).setLngLat([anchor[1], anchor[0]]).addTo(map));
    }
  }

  // Bij nieuwe resultaten: tekenen en het kaartbeeld erop afstemmen.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (placed.length === 1 || single) {
      const c = placed[0]?.coords;
      if (c) map.jumpTo({ center: [c[1], c[0]], zoom: single ? 15 : 13 });
    } else if (placed.length > 1) {
      const lats = placed.map((x) => x.coords[0]);
      const lons = placed.map((x) => x.coords[1]);
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 80, maxZoom: 13, duration: 0 });
    }
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed, ready]);

  const approx = placed.some((x) => x.precision !== "adres");
  return (
    <div style={{ position: "relative", width: "100%", height: height ?? "100%" }}>
      <div ref={box} style={{ position: "absolute", inset: 0 }} role="region" aria-label="Kaart met woningen" />
      {failed && <div className="map-fallback">{failed}</div>}
      {(unplaced > 0 || approx) && (
        <p className="map-note">
          {approx && "≈ betekent: positie bij benadering (straat of gemeente). "}
          {unplaced > 0 && `${unplaced} ${unplaced === 1 ? "woning staat" : "woningen staan"} niet op de kaart: de positie is nog niet bekend.`}
        </p>
      )}
    </div>
  );
}
