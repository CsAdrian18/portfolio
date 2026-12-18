"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { PORTFOLIO } from "@/content/portfolio";
import { getGlobeStatsLabel } from "@/data/places";

const CobeGlobeCanvas = dynamic(() => import("./CobeGlobeCanvas"), {
  ssr: false,
  loading: () => (
    <div
      aria-label="Loading 3D globe"
      className="w-full max-w-[390px] aspect-square mx-auto rounded-full border border-nightBorder/70 bg-[#0D1424] flex items-center justify-center"
    >
      <span className="font-mono text-xs text-creamMuted">
        initializing 3D globe…
      </span>
    </div>
  ),
});

export default function JourneyGlobe() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number>(0); // Start on Stop 01 (Panama) so the route story reads from the beginning
  const stops = PORTFOLIO.journey.stops;
  const activeStop = stops[activeIndex] ?? stops[0];
  const statsLabel = getGlobeStatsLabel();
  const isWhatsNext = activeStop.id === "next";

  return (
    <section
      id="journey"
      aria-labelledby="heading-journey"
      className="scroll-mt-16 py-14 sm:py-20 border-t border-nightBorder/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-amber">
              04 · desk globe
            </p>
            <h2
              id="heading-journey"
              className="font-serif text-4xl sm:text-5xl text-cream mt-1"
            >
              {PORTFOLIO.journey.heading}.
            </h2>
            <p className="text-sm sm:text-base text-creamMuted mt-2 leading-relaxed">
              {PORTFOLIO.journey.subheading}
            </p>
          </div>

          {/* Stat Line Badge: "5 countries lived · 30+ visited" */}
          <div className="self-start md:self-auto inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-nightSurface border border-amber/45 font-mono text-xs sm:text-sm text-cream shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-amber shadow-[0_0_8px_#F5B857]" />
            <span>{statsLabel}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive 3D Dot-Matrix Globe Card (Left 7 Columns) */}
          <div className="lg:col-span-7 rounded-2xl border border-nightBorder bg-[#0E1525] p-4 sm:p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-creamMuted mb-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber" />
                  <span>lived + route</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-creamMuted/70" />
                  <span>visited</span>
                </span>
              </div>
              <span className="text-amber/90">
                drag to spin · click any pin
              </span>
            </div>

            {/* 3D Globe Stage (fixed aspect ratio prevents any CLS) */}
            <div className="relative py-1">
              <CobeGlobeCanvas
                stops={stops}
                activeIndex={activeIndex}
                onSelectStop={setActiveIndex}
                prefersReducedMotion={prefersReducedMotion}
              />

              {/* Pulsing Open-Horizon Badge when "what's next" (no fixed location) is active */}
              {isWhatsNext && (
                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night/95 border border-amber text-amber font-mono text-xs shadow-lampGlow">
                  <span className="w-2 h-2 rounded-full bg-amber animate-ping" />
                  <span>what&apos;s next · open horizon</span>
                </div>
              )}
            </div>

            {/* Accessible Keyboard Route Chapter Strip */}
            <div
              role="tablist"
              aria-label="Lived route and journey chapters"
              className="flex flex-wrap items-center gap-1.5 pt-3 mt-2 border-t border-nightBorder/80"
            >
              {stops.map((stop, idx) => {
                const isSelected = idx === activeIndex;
                const isHorizon = !stop.coords;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIndex(idx)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-xs transition-colors border ${
                      isSelected
                        ? "bg-amber text-night border-amber font-medium"
                        : "bg-night text-creamMuted border-nightBorder hover:text-cream hover:border-amber/60"
                    }`}
                  >
                    {isHorizon && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? "bg-night" : "bg-amber animate-pulse"
                        }`}
                      />
                    )}
                    <span className="opacity-70">0{idx + 1}</span>
                    <span>{stop.place}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chapter Story Postcard (Right 5 Columns) */}
          <div className="lg:col-span-5 rounded-2xl bg-paperStock text-ink p-6 sm:p-7 shadow-polaroid flex flex-col justify-between border-2 border-[#E2D6BE]">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-ink/15">
                <span className="font-mono text-xs uppercase tracking-wider text-[#8F391E]">
                  {activeStop.era}
                </span>
                <span className="px-2 py-0.5 border border-dashed border-ink/40 font-mono text-[10px] uppercase text-inkMuted">
                  {activeStop.tag}
                </span>
              </div>

              <h3 className="font-serif text-4xl sm:text-5xl text-ink leading-none mb-3">
                {activeStop.place}
              </h3>

              <p className="text-sm sm:text-base text-ink/90 leading-relaxed">
                {activeStop.note}
              </p>

              {/* Route bread-crumb summary inside postcard */}
              <div className="mt-6 pt-4 border-t border-ink/10 font-mono text-[11px] text-inkMuted leading-relaxed">
                 Panama → Germany → Nigeria → Saudi Arabia → Spain → FSU (Tallahassee) → FL today → what&apos;s next
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-ink/15 flex items-center justify-between font-mono text-xs">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + stops.length) % stops.length)
                }
                className="px-3 py-1.5 rounded bg-[#E8DEC8] hover:bg-[#DDD0B5] text-ink transition-colors"
              >
                ← prev stop
              </button>
              <span className="text-inkMuted">
                {activeIndex + 1} / {stops.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % stops.length)}
                className="px-3 py-1.5 rounded bg-[#E8DEC8] hover:bg-[#DDD0B5] text-ink transition-colors"
              >
                next stop →
              </button>
            </div>
          </div>
        </div>

        {/* =================================================================
            SPIRAL NOTEBOOK — FIELD NOTES (Linked from Desk Notebook)
        ================================================================= */}
        <div
          id="notebook"
          className="scroll-mt-20 mt-14 pt-12 border-t border-nightBorder/60"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-amber">
                desk notebook · notes &amp; reflections
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl text-cream mt-1">
                {PORTFOLIO.notebook.heading}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-creamMuted max-w-md">
              {PORTFOLIO.notebook.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PORTFOLIO.notebook.entries.map((entry) => (
              <article
                key={entry.id}
                className="rounded-xl border border-nightBorder bg-nightSurface p-5 flex flex-col justify-between hover:border-amber/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-amber mb-2">
                    <span>{entry.dateTag}</span>
                    <span className="text-creamMuted">{entry.tag}</span>
                  </div>
                  <h4 className="font-serif text-2xl text-cream leading-snug mb-2">
                    {entry.title}
                  </h4>
                  <p className="text-sm text-creamMuted leading-relaxed">
                    {entry.note}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
