"use client";
import dynamic from "next/dynamic";
import type { Property } from "@/lib/types";

const PropertyMap = dynamic(() => import("@/components/PropertyMap").then((m) => m.PropertyMap), {
  ssr: false,
  loading: () => <div className="map-fallback">Kaart laden…</div>,
});

export function SingleMap({ p }: { p: Property }) {
  return <PropertyMap properties={[p]} single />;
}
