export interface PlaceEntry {
  name: string;
  lat: number;
  lng: number;
  type: "lived" | "visited";
}

/**
 * Editable places dataset for the 3D "Person of the world" globe.
 * - "lived" entries render as warm amber pins connected by a glowing 3D route arc.
 * - "visited" entries render as small dim cream dots across the globe.
 */
export const PLACES: PlaceEntry[] = [
  // 5 lived countries (in order of route)
  { name: "Panama", lat: 8.9824, lng: -79.5199, type: "lived" },
  { name: "Germany", lat: 50.1109, lng: 8.6821, type: "lived" },
  { name: "Nigeria", lat: 9.0765, lng: 7.3986, type: "lived" },
  { name: "Saudi Arabia", lat: 24.7136, lng: 46.6753, type: "lived" },
  { name: "Spain", lat: 40.4168, lng: -3.7038, type: "lived" },

  // University chapter (FSU)
  { name: "Tallahassee", lat: 30.4383, lng: -84.2807, type: "lived" },

  // TODO(Adrian): add visited countries below (30+ visited total).
  // Once you add entries with `type: "visited"`, the stat line automatically
  // computes the exact visited total from this list instead of showing "30+".
  // Example format:
  // { name: "Country Name", lat: 0.0, lng: 0.0, type: "visited" },
];

export const LIVED_COUNTRIES_COUNT = 5;

export function getGlobeStatsLabel(places: PlaceEntry[] = PLACES): string {
  const visitedEntries = places.filter((p) => p.type === "visited");
  const visitedLabel =
    visitedEntries.length > 0 ? `${visitedEntries.length}` : "30+";
  return `${LIVED_COUNTRIES_COUNT} countries lived · ${visitedLabel} visited`;
}
