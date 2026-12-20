"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PORTFOLIO } from "@/content/portfolio";

export default function JourneyGlobe() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number>(6); // Default to FL ("Today")
  const stops = PORTFOLIO.journey.stops;
  const activeStop = stops[activeIndex] ?? stops[0];

  return (
    <section
      id="journey"
      aria-labelledby="heading-journey"
      className="scroll-mt-16 py-14 sm:py-20 border-t border-nightBorder/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Stylized Night-Atlas SVG Map (Left 8 Columns) */}
          <div className="lg:col-span-8 rounded-2xl border border-nightBorder bg-[#11192B] p-4 sm:p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between font-mono text-[11px] text-creamMuted mb-2">
              <span>route: panama → germany → nigeria → saudi arabia → spain → fsu → fl → next</span>
              <span className="text-amber hidden sm:inline">click any pin</span>
            </div>

            <div className="relative w-full aspect-[800/360]">
              <svg
                viewBox="0 0 800 360"
                fill="none"
                role="img"
                aria-label="Interactive route map showing Panama, Germany, Nigeria, Saudi Arabia, Spain, FSU, FL, and What's Next"
                className="w-full h-full"
              >
                {/* Subtle latitude / longitude grid lines */}
                {[90, 180, 270].map((ly) => (
                  <line
                    key={ly}
                    x1="20"
                    y1={ly}
                    x2="780"
                    y2={ly}
                    stroke="#2A3550"
                    strokeDasharray="4 6"
                    strokeWidth="1"
                  />
                ))}
                {[160, 320, 480, 640].map((lx) => (
                  <line
                    key={lx}
                    x1={lx}
                    y1="20"
                    x2={lx}
                    y2="340"
                    stroke="#2A3550"
                    strokeDasharray="4 6"
                    strokeWidth="1"
                  />
                ))}

                {/* Stylized Hand-Drawn Continent Silhouettes */}
                {/* North America */}
                <path
                  d="M95 78C138 68 205 74 235 110C252 130 232 162 222 182C212 200 206 214 218 225C196 226 178 202 164 184C135 162 92 128 95 78Z"
                  fill="#1C2B45"
                  stroke="#31456A"
                  strokeWidth="1.5"
                />
                {/* South America */}
                <path
                  d="M222 228C248 228 278 254 274 288C270 318 246 340 232 338C218 335 212 272 222 228Z"
                  fill="#1C2B45"
                  stroke="#31456A"
                  strokeWidth="1.5"
                />
                {/* Europe */}
                <path
                  d="M366 86C395 72 444 76 462 104C470 124 446 146 420 152C396 156 372 158 368 144C362 126 355 96 366 86Z"
                  fill="#1C2B45"
                  stroke="#31456A"
                  strokeWidth="1.5"
                />
                {/* Africa & Arabian Peninsula */}
                <path
                  d="M366 164C404 156 448 164 468 176C484 166 508 172 512 194C504 212 478 214 466 226C458 266 438 314 414 314C392 314 388 254 370 230C352 208 352 174 366 164Z"
                  fill="#1C2B45"
                  stroke="#31456A"
                  strokeWidth="1.5"
                />
                {/* Asia & Australia hint */}
                <path
                  d="M484 92C545 78 655 88 696 134C708 164 666 204 620 206C574 208 525 186 506 156C486 132 472 106 484 92Z"
                  fill="#19263D"
                  stroke="#2B3D5E"
                  strokeWidth="1.3"
                />
                <path
                  d="M636 264C664 256 698 268 698 294C698 312 666 320 642 310C626 302 624 272 636 264Z"
                  fill="#19263D"
                  stroke="#2B3D5E"
                  strokeWidth="1.3"
                />

                {/* Curved Dotted Travel Arcs connecting each chapter in sequence */}
                {stops.slice(0, -1).map((stop, idx) => {
                  const next = stops[idx + 1];
                  const midX = (stop.coords.x + next.coords.x) / 2;
                  const midY = Math.min(stop.coords.y, next.coords.y) - 28;
                  const isVisited = idx < activeIndex;
                  return (
                    <path
                      key={`${stop.id}-${next.id}`}
                      d={`M ${stop.coords.x} ${stop.coords.y} Q ${midX} ${midY} ${next.coords.x} ${next.coords.y}`}
                      stroke={isVisited ? "#F5B857" : "#49597A"}
                      strokeWidth={isVisited ? "2" : "1.4"}
                      strokeDasharray="4 4"
                      fill="none"
                    />
                  );
                })}

                {/* Interactive Stop Pins */}
                {stops.map((stop, idx) => {
                  const isSelected = idx === activeIndex;
                  const labelOffsets: Record<string, { dx: number; dy: number }> = {
                    panama: { dx: 0, dy: 17 },
                    fsu: { dx: -16, dy: -10 },
                    fl: { dx: 15, dy: 14 },
                    next: { dx: 0, dy: -13 },
                    spain: { dx: -12, dy: -10 },
                    germany: { dx: 0, dy: -11 },
                    nigeria: { dx: 0, dy: 17 },
                    saudi: { dx: 12, dy: 17 },
                  };
                  const offset = labelOffsets[stop.id] ?? { dx: 0, dy: -11 };
                  return (
                    <g
                      key={stop.id}
                      onClick={() => setActiveIndex(idx)}
                      className="cursor-pointer"
                    >
                      {isSelected && !prefersReducedMotion && (
                        <motion.circle
                          cx={stop.coords.x}
                          cy={stop.coords.y}
                          r={14}
                          fill="#F5B857"
                          initial={{ opacity: 0.45, scale: 0.8 }}
                          animate={{ opacity: [0.45, 0.12, 0.45], scale: [0.9, 1.35, 0.9] }}
                          transition={{ duration: 2.2, repeat: Infinity }}
                        />
                      )}
                      <circle
                        cx={stop.coords.x}
                        cy={stop.coords.y}
                        r={isSelected ? 6.5 : 4.5}
                        fill={isSelected ? "#FFD485" : "#7FB088"}
                        stroke="#0E131F"
                        strokeWidth="2"
                      />
                      <text
                        x={stop.coords.x + offset.dx}
                        y={stop.coords.y + offset.dy}
                        textAnchor="middle"
                        fill={isSelected ? "#FFD485" : "#C8BEA8"}
                        stroke="#11192B"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                        fontSize={isSelected ? "11" : "9.5"}
                        fontFamily="monospace"
                        fontWeight={isSelected ? "bold" : "normal"}
                      >
                        {stop.place}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Accessible Keyboard Timeline Pill Strip */}
            <div
              role="tablist"
              aria-label="Journey chapters"
              className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-nightBorder/80"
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
                    className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors border ${
                      isSelected
                        ? "bg-amber text-night border-amber font-medium"
                        : "bg-night text-creamMuted border-nightBorder hover:text-cream hover:border-amber/60"
                    }`}
                  >
                    <span className="opacity-70 mr-1">0{idx + 1}</span>
                    <span>{stop.place}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chapter Postcard (Right 4 Columns) */}
          <div className="lg:col-span-4 rounded-2xl bg-paperStock text-ink p-6 shadow-polaroid flex flex-col justify-between border-2 border-[#E2D6BE]">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-ink/15">
                <span className="font-mono text-xs uppercase tracking-wider text-[#8F391E]">
                  {activeStop.era}
                </span>
                {/* Postmark stamp graphic */}
                <span className="px-2 py-0.5 border border-dashed border-ink/40 font-mono text-[10px] uppercase text-inkMuted">
                  {activeStop.tag}
                </span>
              </div>

              <h3 className="font-serif text-4xl text-ink leading-none mb-3">
                {activeStop.place}
              </h3>

              <p className="text-sm sm:text-base text-ink/90 leading-relaxed">
                {activeStop.note}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-ink/15 flex items-center justify-between font-mono text-xs">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + stops.length) % stops.length)
                }
                className="px-2.5 py-1 rounded bg-[#E8DEC8] hover:bg-[#DDD0B5] text-ink transition-colors"
              >
                ← prev
              </button>
              <span className="text-inkMuted">
                {activeIndex + 1} / {stops.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % stops.length)}
                className="px-2.5 py-1 rounded bg-[#E8DEC8] hover:bg-[#DDD0B5] text-ink transition-colors"
              >
                next →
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
