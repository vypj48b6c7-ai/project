import type { Property, PropertyType } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

// Er zijn nog geen woningfoto's met gebruiksrecht (zie het assetregister). In plaats van een
// stockfoto of AI-beeld dat voor de echte woning zou kunnen doorgaan, tonen we een sobere
// gevelillustratie van het woningtype, altijd gelabeld als illustratie.

const INK = "#242b2a";
const ROOF = "#899187";
const WALL = "#ffffff";
const GROUND = "#d9ccb7";
const SKY = "#f0e8dc";

function Window({ x, y, w = 18, h = 24 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={SKY} stroke={INK} strokeWidth={1.4} />
      <path d={`M${x + w / 2} ${y}v${h}`} stroke={INK} strokeWidth={1} />
    </g>
  );
}

function Tree({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${200 - 60 * s}) scale(${s})`}>
      <path d="M0 60V32" stroke={INK} strokeWidth={1.4} />
      <ellipse cx="0" cy="22" rx="16" ry="22" fill="#c9cfc4" stroke={INK} strokeWidth={1.2} />
    </g>
  );
}

function Drawing({ type }: { type: PropertyType }) {
  switch (type) {
    case "Rijwoning":
      return (
        <g>
          {[70, 150, 230].map((x, i) => (
            <g key={x} opacity={i === 1 ? 1 : 0.45}>
              <path d={`M${x} 200V95l40-28 40 28v105Z`} fill={WALL} stroke={INK} strokeWidth={1.4} />
              <path d={`M${x - 4} 98l44-32 44 32`} fill="none" stroke={INK} strokeWidth={1.4} />
              <Window x={x + 12} y={108} /><Window x={x + 50} y={108} />
              <Window x={x + 12} y={150} />
              <rect x={x + 52} y={152} width={16} height={48} fill={ROOF} stroke={INK} strokeWidth={1.4} />
            </g>
          ))}
        </g>
      );
    case "Appartement":
    case "Studio":
      return (
        <g>
          <rect x={110} y={52} width={180} height={148} fill={WALL} stroke={INK} strokeWidth={1.4} />
          <path d="M104 52h192" stroke={INK} strokeWidth={2.4} />
          {[64, 100, 136].map((y) => [128, 168, 208, 248].map((x) => <Window key={`${x}-${y}`} x={x} y={y} w={22} h={24} />))}
          <rect x={186} y={172} width={28} height={28} fill={ROOF} stroke={INK} strokeWidth={1.4} />
          <Tree x={78} s={0.9} />
          <Tree x={326} s={0.8} />
        </g>
      );
    case "Pastorie":
      return (
        <g>
          <path d="M100 200V110h200v90Z" fill={WALL} stroke={INK} strokeWidth={1.4} />
          <path d="M92 112 130 70h140l38 42Z" fill={ROOF} stroke={INK} strokeWidth={1.4} />
          <path d="M150 70v-14h10v14M240 70v-14h10v14" stroke={INK} strokeWidth={1.4} fill={WALL} />
          {[118, 156, 226, 264].map((x) => <Window key={x} x={x} y={122} />)}
          {[118, 156, 226, 264].map((x) => <Window key={`b${x}`} x={x} y={160} />)}
          <path d="M188 200v-36a12 12 0 0 1 24 0v36" fill={ROOF} stroke={INK} strokeWidth={1.4} />
          <Tree x={64} s={1.1} />
          <Tree x={338} s={0.95} />
        </g>
      );
    default:
      return (
        <g>
          <path d="M130 200V112l70-50 70 50v88Z" fill={WALL} stroke={INK} strokeWidth={1.4} />
          <path d="M120 118 200 58l80 60" fill="none" stroke={INK} strokeWidth={2} />
          <path d="M236 80V62h12v27" fill={WALL} stroke={INK} strokeWidth={1.4} />
          <Window x={152} y={124} /><Window x={230} y={124} />
          <Window x={152} y={160} />
          <rect x={222} y={154} width={22} height={46} fill={ROOF} stroke={INK} strokeWidth={1.4} />
          <Tree x={84} s={1.05} />
          <Tree x={318} s={0.85} />
        </g>
      );
  }
}

export function PropertyIllustration({ type }: { type: PropertyType }) {
  return (
    <svg className="ill" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="240" fill={SKY} />
      <rect y="200" width="400" height="40" fill={GROUND} />
      <path d="M0 200h400" stroke={INK} strokeWidth={1.2} />
      <Drawing type={type} />
    </svg>
  );
}

export function PropertyMedia({ p, showNote = true, className = "" }: { p: Property; showNote?: boolean; className?: string }) {
  const photo = p.media.find((m) => m.kind === "photo");
  return (
    <div className={`media ${className}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.url} alt={photo.caption} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <PropertyIllustration type={p.type} />
      )}
      {p.origin === "demo" && (
        <div className="media-tags"><StatusBadge status="demo" label="Demowoning" /></div>
      )}
      {!photo && showNote && <span className="media-note">Illustratie · geen foto beschikbaar</span>}
    </div>
  );
}
