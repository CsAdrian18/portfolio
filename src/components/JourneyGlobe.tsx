"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useReducedMotion } from "framer-motion";
import { PORTFOLIO } from "@/content/portfolio";
import { GLOBE_COUNTER_LABEL } from "@/data/places";
import { preloadPaintedGlobe3D } from "./preloadGlobe";
import PlacesListView from "./PlacesListView";

const LazyPaintedGlobe3D = React.lazy(() => preloadPaintedGlobe3D());

interface JourneyGlobeProps {
  onBackToDesk?: () => void;
}

export default function JourneyGlobe({ onBackToDesk }: JourneyGlobeProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"globe" | "list">("globe");
  const [shouldLoadGlobe, setShouldLoadGlobe] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  const stops = PORTFOLIO.journey.stops;
  const activeStop = stops[activeIndex] ?? stops[0];

  // Lazy-load Three.js only when user scrolls down near #journey (or clicks a globe control)
  useEffect(() => {
    if (shouldLoadGlobe) return;
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadGlobe(true);
          io.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldLoadGlobe]);

  const handleBackToDesk = () => {
    if (onBackToDesk) {
      onBackToDesk();
      return;
    }
    const deskEl = document.getElementById("desk");
    if (deskEl) {
      deskEl.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="heading-journey"
      className="scroll-mt-16 py-16 sm:py-20 border-t border-nightBorder/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header + Counter + Globe / List Toggle */}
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

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto shrink-0">
            <p className="text-sm text-cream font-medium">
              {GLOBE_COUNTER_LABEL}
            </p>

            <div
              role="group"
              aria-label="Places view mode"
              className="inline-flex items-center p-0.5 rounded-lg bg-nightSurface border border-nightBorder text-xs"
            >
              <button
                type="button"
                onClick={() => {
                  setShouldLoadGlobe(true);
                  setViewMode("globe");
                }}
                aria-pressed={viewMode === "globe"}
                className={`min-h-[32px] px-3 py-1 rounded-md font-medium transition-colors ${
                  viewMode === "globe"
                    ? "bg-amber text-night"
                    : "text-creamMuted hover:text-cream"
                }`}
              >
                Globe
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                className={`min-h-[32px] px-3 py-1 rounded-md font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-amber text-night"
                    : "text-creamMuted hover:text-cream"
                }`}
              >
                List
              </button>
            </div>
          </div>
        </div>

        {viewMode === "list" ? (
          <div className="rounded-2xl border border-nightBorder/80 bg-[#0D1422] p-6 sm:p-8">
            <PlacesListView />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Painted 3D Natural Earth Globe (Left 7 Columns) */}
            <div className="lg:col-span-7 rounded-2xl border border-nightBorder/80 bg-[#0D1422] p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-creamMuted mb-2">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber" />
                    <span>Lived</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#C8C1A0]" />
                    <span>Visited country</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cream" />
                    <span>Visited city</span>
                  </span>
                </div>
                <span>Drag to spin or hover a city dot</span>
              </div>

              <div className="relative py-1 max-w-[420px] w-full mx-auto">
                {shouldLoadGlobe ? (
                  <Suspense
                    fallback={
                      <div
                        aria-label="Loading painted 3D globe"
                        className="w-full aspect-square rounded-full border border-nightBorder/60 bg-[#18273A] flex items-center justify-center"
                      >
                        <span className="text-xs text-creamMuted">
                          Loading globe…
                        </span>
                      </div>
                    }
                  >
                    <LazyPaintedGlobe3D
                      stops={stops}
                      activeIndex={activeIndex}
                      onSelectStop={setActiveIndex}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  </Suspense>
                ) : (
                  <div className="w-full aspect-square rounded-full border border-nightBorder/60 bg-[#18273A] flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setShouldLoadGlobe(true)}
                      className="px-4 py-2 rounded-lg bg-amber text-night text-xs font-semibold"
                    >
                      Open 3D globe
                    </button>
                  </div>
                )}
              </div>

              {/* Lived Stops Selector — No numbered "01 /" labels, no mono */}
              <div
                role="tablist"
                aria-label="Places lived"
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
                      className={`px-3 py-1 rounded-md text-xs transition-colors border ${
                        isSelected
                          ? "bg-amber text-night border-amber font-semibold"
                          : "bg-night text-creamMuted border-nightBorder hover:text-cream hover:border-amber/50"
                      }`}
                    >
                      {stop.place}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Postcard-Sized Cream Story Card — Height Fits Content (No Big Empty Box) */}
            <div className="lg:col-span-5 h-fit self-center rounded-2xl bg-paperStock text-ink p-6 shadow-polaroid border border-[#DFD4BE]">
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-ink/15 text-xs text-inkMuted">
                <span className="font-medium text-ink">
                  {activeStop.statusLabel}
                </span>
                <span>
                  {activeIndex + 1} of {stops.length}
                </span>
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-ink leading-tight mb-2">
                {activeStop.place}
              </h3>

              <p className="text-sm sm:text-base text-ink/90 leading-relaxed">
                {activeStop.note}
              </p>

              <div className="pt-4 mt-5 border-t border-ink/15 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev - 1 + stops.length) % stops.length
                      )
                    }
                    className="min-h-[34px] px-3.5 py-1.5 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % stops.length)
                    }
                    className="min-h-[34px] px-3.5 py-1.5 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
                  >
                    Next
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleBackToDesk}
                  className="min-h-[34px] px-3.5 py-1.5 rounded border border-ink/25 hover:bg-[#E7DCC7] text-ink transition-colors"
                >
                  Back to desk
                </button>
              </div>
            </div>
          </div>
        )}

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
