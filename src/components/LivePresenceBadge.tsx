"use client";

import React, { useEffect, useRef, useState } from "react";
import { FloridaPresence } from "@/lib/presence";

interface LivePresenceBadgeProps {
  presence: FloridaPresence | null;
  prefersReducedMotion: boolean;
}

/**
 * Top-bar live presence indicator next to Adrian's name:
 * "FL · 9:41 PM · building after 5"
 * Minute digits slide 100% -> 0 (masked, 300ms ease-out) on minute ticks.
 */
export default function LivePresenceBadge({
  presence,
  prefersReducedMotion,
}: LivePresenceBadgeProps) {
  const prevMinuteRef = useRef<string | null>(null);
  const [tickKey, setTickKey] = useState<number>(0);

  useEffect(() => {
    if (!presence) return;
    if (
      prevMinuteRef.current !== null &&
      prevMinuteRef.current !== presence.minutePart &&
      !prefersReducedMotion
    ) {
      setTickKey((k) => k + 1);
    }
    prevMinuteRef.current = presence.minutePart;
  }, [presence, prefersReducedMotion]);

  if (!presence) {
    return null;
  }

  const dotColor =
    presence.status === "building after 5"
      ? "bg-amber shadow-[0_0_6px_rgba(232,169,81,0.8)]"
      : presence.status === "at the 9-to-5"
      ? "bg-sage shadow-[0_0_6px_rgba(125,169,134,0.7)]"
      : presence.status === "out living"
      ? "bg-sky-400"
      : "bg-creamMuted/50";

  return (
    <div
      aria-label={`Florida local time ${presence.timeString}, status: ${presence.status}`}
      className="inline-flex items-center gap-1 sm:gap-2 px-1.5 sm:px-2.5 py-1 rounded-full bg-nightSurface border border-nightBorder shadow-sm text-[10px] sm:text-xs text-cream leading-none shrink-0"
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`}
      />

      <span className="font-mono text-cream/95 whitespace-nowrap inline-flex items-center">
        <span className="sm:hidden">FL&nbsp;{presence.hourPart}</span>
        <span className="hidden sm:inline">FL · {presence.hourPart}</span>
        <span className="inline-flex overflow-hidden h-[1.1em] items-center">
          <span
            key={tickKey}
            className={tickKey > 0 && !prefersReducedMotion ? "clock-minute-slide" : ""}
          >
            {presence.minutePart}
          </span>
        </span>
        <span>&nbsp;{presence.dayPeriod}</span>
      </span>

      <span
        aria-hidden="true"
        className="hidden md:inline text-creamMuted/45"
      >
        ·
      </span>
      <span className="hidden md:inline text-cream/85 truncate">
        {presence.status}
      </span>
    </div>
  );
}
