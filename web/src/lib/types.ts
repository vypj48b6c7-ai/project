// Eén intern woningformaat voor elke bron (masterprompt deel 11).
// Elk feit draagt zijn eigen status en bron, zodat de interface nooit
// een schatting of demowaarde als vaststaand feit kan tonen.

export type FactStatus = "verified" | "estimate" | "demo" | "missing";

export interface Source {
  /** Naam van de organisatie, bv. "immo.notaris.be" */
  name: string;
  /** Link naar de oorspronkelijke publicatie */
  url?: string;
}

export interface Fact<T> {
  value: T | null;
  status: FactStatus;
  source?: Source;
  /** Datum waarop de waarde laatst gecontroleerd is, YYYY-MM-DD */
  checkedOn?: string;
  /** Korte uitleg, bv. hoe een schatting tot stand kwam */
  note?: string;
}

export type Transaction = "koop" | "huur";

export type PropertyType =
  | "Rijwoning"
  | "Halfopen bebouwing"
  | "Open bebouwing"
  | "Appartement"
  | "Pastorie"
  | "Studio";

export type ListingStatus = "beschikbaar" | "onder bod" | "verlopen" | "onbekend";

export type LocationPrecision = "adres" | "straat" | "gemeente";

export interface PropertyLocation {
  street: string | null;
  number: string | null;
  postalCode: string;
  municipality: string;
  /** Deelgemeente of wijk, als bekend */
  district?: string;
  province: string;
  /** WGS84 [lat, lon]; null als de positie nog niet vaststaat */
  coords: [number, number] | null;
  precision: LocationPrecision;
  coordsNote?: string;
}

export interface SaleEvent {
  label: string;
  /** ISO-datum met tijdzone */
  at: string;
}

export interface Property {
  /** Interne id, stabiel en leesbaar in de url */
  id: string;
  /** Is dit echt aanbod of demonstratie? Bepaalt het label overal. */
  origin: "listing" | "demo";
  transaction: Transaction;
  type: PropertyType;
  status: ListingStatus;
  title: string;
  location: PropertyLocation;
  /** Vraagprijs of instelprijs (koop) of maandhuur (huur), in euro */
  price: Fact<number>;
  priceLabel: string;
  bedrooms: Fact<number>;
  bathrooms: Fact<number>;
  livingArea: Fact<number>;
  plotArea: Fact<number>;
  buildYear: Fact<number>;
  epcLabel: Fact<string>;
  epcKwh: Fact<number>;
  heating: Fact<string>;
  garden: Fact<boolean>;
  parking: Fact<string>;
  facades: Fact<number>;
  availableFrom: Fact<string>;
  description: string;
  highlights: string[];
  /** Punten die de gebruiker zelf moet navragen */
  questions: string[];
  /** Risico's of aandachtspunten uit de advertentie of officiële bronnen */
  attention: { title: string; detail: string; status: FactStatus; source?: Source }[];
  timeline: SaleEvent[];
  agent: { name: string; role: string } | null;
  source: Source & { externalId?: string };
  publishedOn: string | null;
  lastVerifiedOn: string;
  /** Beschikbare media; leeg = geen beelden met gebruiksrecht */
  media: { kind: "photo" | "panorama" | "video" | "floorplan" | "model3d"; url: string; caption: string }[];
}

export interface SearchFilters {
  transaction?: Transaction;
  place?: string;
  type?: PropertyType;
  priceMax?: number;
  priceMin?: number;
  bedroomsMin?: number;
  areaMin?: number;
  garden?: boolean;
  sort?: "relevant" | "prijs-op" | "prijs-af" | "nieuw";
}
