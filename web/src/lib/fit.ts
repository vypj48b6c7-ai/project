import type { Household } from "./client-store";
import type { FactStatus, Property } from "./types";

// Levensstijl-controle: toetst de woning aan de keuzes van de gebruiker.
// Bewust geen totaalscore en geen oordeel "geschikt": HOMEVERSE beslist niet (masterprompt deel 7.8).
// Elke controle toont haar redenering en de status van de gegevens waarop ze steunt.

export type Outcome = "ok" | "krap" | "tekort" | "onbekend";

export interface Check {
  question: string;
  outcome: Outcome;
  reasoning: string;
  basedOn: FactStatus;
}

export function roomsNeeded(h: Household): { rooms: number; explain: string } {
  // Aanname, zichtbaar voor de gebruiker: twee volwassenen delen een kamer, elke extra volwassene en
  // elk kind krijgt een eigen kamer, en een thuiswerkplek vraagt een aparte kamer.
  const adultRooms = h.adults <= 2 ? (h.adults > 0 ? 1 : 0) : 1 + (h.adults - 2);
  const rooms = adultRooms + h.children.length + h.homeOffice;
  const parts = [`${adultRooms} voor ${h.adults === 1 ? "de volwassene" : "de volwassenen"}`];
  if (h.children.length) parts.push(`${h.children.length} voor de kinderen`);
  if (h.homeOffice) parts.push(`${h.homeOffice} als bureau`);
  return { rooms, explain: parts.join(", ") };
}

export function checkFit(p: Property, h: Household): Check[] {
  const checks: Check[] = [];
  const beds = p.bedrooms.value;
  const need = roomsNeeded(h);

  checks.push(
    beds == null
      ? { question: "Genoeg slaapkamers?", outcome: "onbekend", reasoning: "Het aantal slaapkamers is niet bekend.", basedOn: "missing" }
      : {
          question: "Genoeg slaapkamers?",
          outcome: beds >= need.rooms ? "ok" : beds === need.rooms - 1 ? "krap" : "tekort",
          reasoning: `Je hebt ${need.rooms} ${need.rooms === 1 ? "kamer" : "kamers"} nodig (${need.explain}). De woning heeft er ${beds}.${
            beds === need.rooms - 1 ? " Kinderen die een kamer delen of een bureau in de leefruimte kunnen het verschil maken." : ""
          }`,
          basedOn: p.bedrooms.status,
        },
  );

  if (h.homeOffice > 0 && beds != null && beds < need.rooms) {
    checks.push({
      question: "Plaats voor thuiswerk?",
      outcome: "krap",
      reasoning: "Er is geen aparte kamer over voor een bureau. Een werkplek in de leefruimte of op een zolder is na te vragen.",
      basedOn: p.bedrooms.status,
    });
  }

  if (h.pets.dog) {
    const g = p.garden;
    checks.push(
      g.value == null
        ? { question: "Buitenruimte voor de hond?", outcome: "onbekend", reasoning: "Of er een tuin is, staat niet in de gegevens. Vraag het na of bekijk de luchtfoto.", basedOn: g.status }
        : g.value
          ? { question: "Buitenruimte voor de hond?", outcome: "ok", reasoning: `Er is een tuin${p.plotArea.value ? ` (perceel ${p.plotArea.value} m²)` : ""}.`, basedOn: g.status }
          : { question: "Buitenruimte voor de hond?", outcome: "tekort", reasoning: "Geen tuin. Een park in de buurt kan helpen; dat volgt in de buurtanalyse.", basedOn: g.status },
    );
  }

  if (h.needsStepFree) {
    checks.push({
      question: "Zonder trappen bereikbaar?",
      outcome: "onbekend",
      reasoning:
        p.type === "Appartement"
          ? "Of er een lift en een drempelvrije toegang is, staat niet in de gegevens."
          : "Bij een woning met verdiepingen liggen de slaapkamers meestal boven. Vraag na of er beneden een slaapkamer en badkamer zijn.",
      basedOn: "missing",
    });
  }

  if (h.children.some((c) => c === "0-3" || c === "4-11") && p.garden.value === false) {
    checks.push({
      question: "Buitenspelen voor jonge kinderen?",
      outcome: "krap",
      reasoning: "Geen eigen tuin. Speelpleinen en parken in de buurt volgen in de buurtanalyse.",
      basedOn: p.garden.status,
    });
  }

  return checks;
}

export const OUTCOME_LABEL: Record<Outcome, string> = {
  ok: "Past",
  krap: "Krap",
  tekort: "Tekort",
  onbekend: "Onbekend",
};

const BASIS: Record<FactStatus, string> = {
  verified: "bevestigde gegevens",
  estimate: "een schatting",
  demo: "demogegevens",
  missing: "ontbrekende gegevens",
};

export const basisLabel = (s: FactStatus) => `Op basis van ${BASIS[s]}`;
