export type PlaceType = "lived" | "country" | "city";

export interface PlaceEntry {
  name: string;
  lat: number;
  lng: number;
  type: PlaceType;
  country: string;
  state?: string;
  /** ISO 3166-1 numeric code used to tint visited/lived countries on the Natural Earth map */
  isoNumeric?: string;
  current?: boolean;
}

export const LIVED_COUNTRIES_COUNT = 5;
export const GLOBE_COUNTER_LABEL = "5 countries lived · 30+ visited";

export const PLACES: PlaceEntry[] = [
  // Lived (5 countries + current home in Tallahassee, FL)
  {
    name: "Panama",
    lat: 8.9824,
    lng: -79.5199,
    type: "lived",
    country: "Panama",
    isoNumeric: "591",
  },
  {
    name: "Germany",
    lat: 50.1109,
    lng: 8.6821,
    type: "lived",
    country: "Germany",
    isoNumeric: "276",
  },
  {
    name: "Nigeria",
    lat: 9.0765,
    lng: 7.3986,
    type: "lived",
    country: "Nigeria",
    isoNumeric: "566",
  },
  {
    name: "Saudi Arabia",
    lat: 24.7136,
    lng: 46.6753,
    type: "lived",
    country: "Saudi Arabia",
    isoNumeric: "682",
  },
  {
    name: "Spain",
    lat: 40.4168,
    lng: -3.7038,
    type: "lived",
    country: "Spain",
    isoNumeric: "724",
  },
  {
    name: "Tallahassee, FL",
    lat: 30.4383,
    lng: -84.2807,
    type: "lived",
    country: "United States",
    state: "Florida",
    isoNumeric: "840",
    current: true,
  },

  // Visited countries
  {
    name: "Bahrain",
    lat: 26.0667,
    lng: 50.5577,
    type: "country",
    country: "Bahrain",
    isoNumeric: "048",
  },
  {
    name: "United Arab Emirates",
    lat: 24.4539,
    lng: 54.3773,
    type: "country",
    country: "United Arab Emirates",
    isoNumeric: "784",
  },
  {
    name: "United Kingdom",
    lat: 51.5072,
    lng: -0.1276,
    type: "country",
    country: "United Kingdom",
    isoNumeric: "826",
  },
  {
    name: "France",
    lat: 48.8566,
    lng: 2.3522,
    type: "country",
    country: "France",
    isoNumeric: "250",
  },
  {
    name: "Netherlands",
    lat: 52.3676,
    lng: 4.9041,
    type: "country",
    country: "Netherlands",
    isoNumeric: "528",
  },
  {
    name: "United States",
    lat: 39.8283,
    lng: -98.5795,
    type: "country",
    country: "United States",
    isoNumeric: "840",
  },

  // Visited cities — Texas
  {
    name: "Houston",
    lat: 29.7604,
    lng: -95.3698,
    type: "city",
    country: "United States",
    state: "Texas",
  },
  {
    name: "Galveston",
    lat: 29.3013,
    lng: -94.7977,
    type: "city",
    country: "United States",
    state: "Texas",
  },
  {
    name: "Dallas",
    lat: 32.7767,
    lng: -96.797,
    type: "city",
    country: "United States",
    state: "Texas",
  },
  {
    name: "Austin",
    lat: 30.2672,
    lng: -97.7431,
    type: "city",
    country: "United States",
    state: "Texas",
  },

  // Visited cities — California
  {
    name: "Los Angeles",
    lat: 34.0522,
    lng: -118.2437,
    type: "city",
    country: "United States",
    state: "California",
  },
  {
    name: "San Francisco",
    lat: 37.7749,
    lng: -122.4194,
    type: "city",
    country: "United States",
    state: "California",
  },

  // Visited cities — Louisiana
  {
    name: "New Orleans",
    lat: 29.9511,
    lng: -90.0715,
    type: "city",
    country: "United States",
    state: "Louisiana",
  },
  {
    name: "Lafayette",
    lat: 30.2241,
    lng: -92.0198,
    type: "city",
    country: "United States",
    state: "Louisiana",
  },
  {
    name: "Baton Rouge",
    lat: 30.4515,
    lng: -91.1871,
    type: "city",
    country: "United States",
    state: "Louisiana",
  },
  {
    name: "Natchitoches",
    lat: 31.7607,
    lng: -93.0863,
    type: "city",
    country: "United States",
    state: "Louisiana",
  },

  // Visited cities — Florida
  {
    name: "Orlando",
    lat: 28.5383,
    lng: -81.3792,
    type: "city",
    country: "United States",
    state: "Florida",
  },
  {
    name: "Daytona Beach",
    lat: 29.2108,
    lng: -81.0228,
    type: "city",
    country: "United States",
    state: "Florida",
  },
  {
    name: "Tallahassee",
    lat: 30.4383,
    lng: -84.2807,
    type: "city",
    country: "United States",
    state: "Florida",
    current: true,
  },
  {
    name: "St. George Island",
    lat: 29.6588,
    lng: -84.8802,
    type: "city",
    country: "United States",
    state: "Florida",
  },

  // Visited cities — Abroad
  {
    name: "Dubai",
    lat: 25.2048,
    lng: 55.2708,
    type: "city",
    country: "United Arab Emirates",
  },
  {
    name: "Tenerife",
    lat: 28.2916,
    lng: -16.6291,
    type: "city",
    country: "Spain",
  },

  // TODO(Adrian): more places
];
