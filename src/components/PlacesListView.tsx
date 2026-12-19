"use client";

import React, { useMemo } from "react";
import { PLACES } from "@/data/places";

interface CityItem {
  name: string;
  lived: boolean;
  current: boolean;
}

interface PlaceGroup {
  key: string;
  heading: string;
  sublabel?: string;
  lived: boolean;
  current: boolean;
  cities: CityItem[];
}

export default function PlacesListView({ compact = false }: { compact?: boolean }) {
  const groups = useMemo<PlaceGroup[]>(() => {
    const map = new Map<string, PlaceGroup>();

    // First register countries (and lived countries) in order
    for (const p of PLACES) {
      if (p.type === "lived" && !p.state) {
        map.set(p.country, {
          key: p.country,
          heading: p.country,
          lived: true,
          current: Boolean(p.current),
          cities: [],
        });
      }
    }

    // Register US states that appear in PLACES (lived or visited cities)
    for (const p of PLACES) {
      if (p.country === "United States" && p.state) {
        const key = `US:${p.state}`;
        const existing = map.get(key);
        if (!existing) {
          map.set(key, {
            key,
            heading: p.state,
            sublabel: "United States",
            lived: p.type === "lived" || Boolean(p.current),
            current: Boolean(p.current),
            cities: [],
          });
        } else {
          if (p.type === "lived" || p.current) existing.lived = true;
          if (p.current) existing.current = true;
        }
      }
    }

    // Register remaining visited countries (excluding United States umbrella since US states are grouped directly)
    for (const p of PLACES) {
      if (p.type === "country" && p.country !== "United States") {
        if (!map.has(p.country)) {
          map.set(p.country, {
            key: p.country,
            heading: p.country,
            lived: false,
            current: false,
            cities: [],
          });
        }
      }
    }

    // Attach cities under their country or US state
    for (const p of PLACES) {
      if (p.type === "city") {
        const key =
          p.country === "United States" && p.state ? `US:${p.state}` : p.country;
        let group = map.get(key);
        if (!group) {
          group = {
            key,
            heading: p.state ?? p.country,
            sublabel: p.state ? p.country : undefined,
            lived: false,
            current: false,
            cities: [],
          };
          map.set(key, group);
        }
        if (!group.cities.some((c) => c.name === p.name)) {
          const isLivedCity =
            Boolean(p.current) ||
            PLACES.some(
              (lp) =>
                lp.type === "lived" &&
                Math.abs(lp.lat - p.lat) < 0.03 &&
                Math.abs(lp.lng - p.lng) < 0.03
            );
          group.cities.push({
            name: p.name,
            lived: isLivedCity,
            current: Boolean(p.current),
          });
        }
      }
    }

    return Array.from(map.values());
  }, []);

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${
        compact ? "gap-x-6 gap-y-4" : "gap-x-8 gap-y-6"
      }`}
    >
      {groups.map((group) => (
        <div
          key={group.key}
          className="pt-3 border-t border-nightBorder/80 flex flex-col gap-1.5"
        >
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h3
                className={`font-serif ${
                  compact ? "text-xl" : "text-2xl"
                } text-cream leading-snug`}
              >
                {group.heading}
              </h3>
              {group.sublabel && (
                <p className="text-xs text-creamMuted">{group.sublabel}</p>
              )}
            </div>

            {group.lived && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber/15 border border-amber/50 text-xs text-amber font-medium shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber" />
                <span>{group.current ? "Lived (current)" : "Lived"}</span>
              </span>
            )}
          </div>

          {group.cities.length > 0 && (
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-creamMuted mt-0.5">
              {group.cities.map((city) => (
                <li
                  key={city.name}
                  className="inline-flex items-center gap-1.5"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      city.lived ? "bg-amber" : "bg-creamMuted/60"
                    }`}
                  />
                  <span className={city.lived ? "text-cream font-medium" : ""}>
                    {city.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
