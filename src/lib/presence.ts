"use client";

import { useEffect, useState } from "react";

export type PresenceTimeMode = "night" | "day";

export interface FloridaPresence {
  /** e.g. "9:41 PM" */
  timeString: string;
  /** e.g. "9:" */
  hourPart: string;
  /** e.g. "41" */
  minutePart: string;
  /** e.g. "PM" */
  dayPeriod: string;
  /** Schedule-driven live status */
  status:
    | "at the 9-to-5"
    | "building after 5"
    | "lamp's off, back soon"
    | "out living";
  /** True only Mon-Fri 09:00-16:59 America/New_York */
  isWeekdayWorkHours: boolean;
  /** "day" if Mon-Fri 9-17 ET, else "night" */
  clockDefaultMode: PresenceTimeMode;
}

export const MODE_STORAGE_KEY = "adrian_desk_v7_time_mode";

export function getSavedModeOverride(): PresenceTimeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (val === "day" || val === "night") return val;
  } catch {
    // Ignore storage errors in private browsing / sandboxed iframes
  }
  return null;
}

export function saveModeOverride(mode: PresenceTimeMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

export function computeFloridaPresence(date: Date = new Date()): FloridaPresence {
  let hour24 = date.getHours();
  let minute2 = String(date.getMinutes()).padStart(2, "0");
  let weekdayShort = "Mon";
  let hour12 = String(hour24 % 12 || 12);
  let dayPeriod = hour24 >= 12 ? "PM" : "AM";

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);

    const map: Record<string, string> = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    weekdayShort = map.weekday || "Mon";
    const parsedH = Number(map.hour);
    hour24 = Number.isNaN(parsedH) ? 0 : parsedH === 24 ? 0 : parsedH;
    minute2 = (map.minute || "00").padStart(2, "0");

    const parts12 = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(date);
    const map12: Record<string, string> = {};
    for (const p of parts12) {
      map12[p.type] = p.value;
    }
    hour12 = map12.hour || String(hour24 % 12 || 12);
    dayPeriod = (map12.dayPeriod || (hour24 >= 12 ? "PM" : "AM")).toUpperCase();
  } catch {
    // Fallback to local clock if Intl timeZone is unavailable
  }

  const isWeekend = weekdayShort === "Sat" || weekdayShort === "Sun";
  const isDaytime = hour24 >= 9 && hour24 < 17;
  const isWeekdayWorkHours = !isWeekend && isDaytime;

  let status: FloridaPresence["status"];
  if (hour24 >= 17 || hour24 < 1) {
    status = "building after 5";
  } else if (hour24 >= 1 && hour24 < 9) {
    status = "lamp's off, back soon";
  } else if (isWeekend) {
    status = "out living";
  } else {
    status = "at the 9-to-5";
  }

  const timeString = `${hour12}:${minute2} ${dayPeriod}`;

  return {
    timeString,
    hourPart: `${hour12}:`,
    minutePart: minute2,
    dayPeriod,
    status,
    isWeekdayWorkHours,
    clockDefaultMode: isWeekdayWorkHours ? "day" : "night",
  };
}

/**
 * Live America/New_York presence hook aligned to the exact minute boundary.
 * Pauses interval ticks automatically while the browser tab is hidden.
 */
export function useFloridaPresence(tabHidden: boolean): FloridaPresence | null {
  const [presence, setPresence] = useState<FloridaPresence | null>(null);

  useEffect(() => {
    const update = () => setPresence(computeFloridaPresence(new Date()));
    update();

    if (tabHidden) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;
    const msUntilNextMinute = (60 - new Date().getSeconds()) * 1000 + 40;

    const alignTimeout = setTimeout(() => {
      update();
      intervalId = setInterval(update, 60_000);
    }, msUntilNextMinute);

    return () => {
      clearTimeout(alignTimeout);
      if (intervalId) clearInterval(intervalId);
    };
  }, [tabHidden]);

  return presence;
}
