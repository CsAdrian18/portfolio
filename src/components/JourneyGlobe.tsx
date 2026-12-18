"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { PORTFOLIO } from "@/content/portfolio";
import { PLACES, LIVED_COUNTRIES_COUNT } from "@/data/places";

const CobeGlobeCanvas = dynamic(() => import("./CobeGlobeCanvas"), {
  ssr: false,
  loading: () => (
    <div
      aria-label="Loading 3D globe"
      className="w-full max-w-[390px] aspect-square mx-auto rounded-full border border-nightBorder/60 bg-[#0D1423] flex items-center justify-center"
    >
      <span className="text-xs text-creamMuted">Loading globe…</span>
    </div>
  ),
});

interface JourneyGlobeProps {
  globeZoomTrigger?: number;
}

export default function JourneyGlobe({ globeZoomTrigger = 0 }: JourneyGlobeProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const stops = PORTFOLIO.journey.stops;
  const activeStop = stops[activeIndex] ?? stops[0];

  const visitedCount = PLACES.filter((p) => p.type === "visited").length;
  const visitedLabel = visitedCount > 0 ? `${visitedCount}` : "30+";
  const statsLabel = `${LIVED_COUNTRIES_COUNT} countries lived, ${visitedLabel} visited`;
  const isWhatsNext = activeStop.id === "next";

  return (
    <section
      id="journey"
      aria-labelledby="heading-journey"
      className="scroll-mt-16 py-16 sm:py-20 border-t border-nightBorder/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2
              id="heading-journey"
              className="font-serif text-4xl sm:text-5xl text-cream"
            >
              {PORTFOLIO.journey.heading}
            </h2>
            <p className="text-sm sm:text-base text-creamMuted mt-2 leading-relaxed">
              {PORTFOLIO.journey.subheading}
            </p>
          </div>

          <p className="text-sm text-cream font-medium self-start md:self-auto shrink-0">
            {statsLabel}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive 3D Dot-Matrix Globe (Left 7 Columns) */}
          <motion.div
            key={globeZoomTrigger}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0.35, scale: 0.92 }
            }
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 rounded-2xl border border-nightBorder/80 bg-[#0D1422] p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-creamMuted mb-2">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber" />
                  <span>Lived</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-creamMuted/70" />
                  <span>Visited</span>
                </span>
              </div>
              <span>Drag to spin or select a stop</span>
            </div>

            <div className="relative py-1">
              <CobeGlobeCanvas
                stops={stops}
                activeIndex={activeIndex}
                onSelectStop={setActiveIndex}
                prefersReducedMotion={prefersReducedMotion}
              />

              {isWhatsNext && (
                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night/95 border border-amber/70 text-amber text-xs">
                  <span className="w-2 h-2 rounded-full bg-amber animate-ping" />
                  <span>What&apos;s next — open horizon</span>
                </div>
              )}
            </div>

            {/* 7 Sequenced Globe Stops */}
            <div
              role="tablist"
              aria-label="Lived route and journey chapters"
              className="flex flex-wrap items-center gap-1.5 pt-3 mt-2 border-t border-nightBorder/70"
            >
              {stops.map((stop, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIndex(idx)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors border ${
                      isSelected
                        ? "bg-amber text-night border-amber font-semibold"
                        : "bg-night text-creamMuted border-nightBorder hover:text-cream hover:border-amber/50"
                    }`}
                  >
                    <span className="opacity-70">{idx + 1}.</span>
                    <span>{stop.place}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Cream Story Card (Right 5 Columns) */}
          <div className="lg:col-span-5 rounded-2xl bg-paperStock text-ink p-6 sm:p-7 shadow-polaroid flex flex-col justify-between border border-[#DFD4BE]">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-ink/15 text-xs text-inkMuted">
                <span className="font-medium text-ink">{activeStop.era}</span>
                <span>{activeStop.tag}</span>
              </div>

              <h3 className="font-serif text-4xl sm:text-5xl text-ink leading-none mb-3">
                {activeStop.place}
              </h3>

              <p className="text-sm sm:text-base text-ink/90 leading-relaxed">
                {activeStop.note}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-ink/15 flex items-center justify-between text-xs font-medium">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) => (prev - 1 + stops.length) % stops.length
                  )
                }
                className="px-3.5 py-1.5 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
              >
                Previous
              </button>
              <span className="text-inkMuted">
                {activeIndex + 1} of {stops.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % stops.length)
                }
                className="px-3.5 py-1.5 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* =================================================================
            FIELD NOTES (De-templated clean divider layout)
        ================================================================= */}
        <div
          id="notebook"
          className="scroll-mt-20 mt-16 pt-14 border-t border-nightBorder/60"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <h3 className="font-serif text-3xl sm:text-4xl text-cream">
              {PORTFOLIO.notebook.heading}
            </h3>
            <p className="text-xs sm:text-sm text-creamMuted max-w-md">
              {PORTFOLIO.notebook.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PORTFOLIO.notebook.entries.map((entry) => (
              <article
                key={entry.id}
                className="pt-4 border-t border-nightBorder/80 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-creamMuted mb-2">{entry.tag}</p>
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
