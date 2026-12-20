"use client";

import React from "react";
import { DeskObjectId } from "@/content/portfolio";

export type MarginNoteKey =
  | "zimaboard"
  | "pi"
  | "coffee"
  | "monitor"
  | "hoodie"
  | "globe"
  | "badge"
  | "notebook";

interface MarginNoteSpec {
  key: MarginNoteKey;
  doorId: DeskObjectId;
  text: string;
  /** Text position in 1600x900 painted stage space */
  textX: number;
  textY: number;
  rotate: number;
  textAnchor?: "start" | "middle" | "end";
  /** Hand-drawn slightly wobbly main shaft path */
  shaftPath: string;
  /** Hand-drawn two-stroke or V-stroke arrowhead path */
  headPath: string;
}

const MARGIN_NOTES: MarginNoteSpec[] = [
  {
    key: "hoodie",
    doorId: "hoodie",
    text: "my brand. drop 01 in 2027",
    textX: 88,
    textY: 438,
    rotate: -4.2,
    textAnchor: "start",
    shaftPath: "M 176 452 C 186 471, 184 489, 195 512",
    headPath: "M 184 503 L 196 514 L 201 498",
  },
  {
    key: "zimaboard",
    doorId: "homelab",
    text: "runs my local AI",
    textX: 256,
    textY: 544,
    rotate: -3.4,
    textAnchor: "start",
    shaftPath: "M 382 548 C 403 553, 417 564, 434 581",
    headPath: "M 421 579 L 435 582 L 432 568",
  },
  {
    key: "pi",
    doorId: "homelab",
    text: "she's still learning her name",
    textX: 356,
    textY: 496,
    rotate: -2.2,
    textAnchor: "start",
    shaftPath: "M 514 508 C 560 526, 598 552, 625 582",
    headPath: "M 613 576 L 626 584 L 628 569",
  },
  {
    key: "coffee",
    doorId: "coffee",
    text: "brewing since 17:00",
    textX: 416,
    textY: 782,
    rotate: -2.1,
    textAnchor: "start",
    shaftPath: "M 498 762 C 503 751, 507 742, 513 728",
    headPath: "M 504 736 L 514 727 L 519 740",
  },
  {
    key: "monitor",
    doorId: "monitor",
    text: "everything I'm building",
    textX: 1036,
    textY: 364,
    rotate: 1.8,
    textAnchor: "middle",
    shaftPath: "M 1012 374 C 1000 383, 989 390, 976 398",
    headPath: "M 988 397 L 975 399 L 981 387",
  },
  {
    key: "badge",
    doorId: "badge",
    text: "the 9-to-5",
    textX: 836,
    textY: 604,
    rotate: 2.2,
    textAnchor: "start",
    shaftPath: "M 826 599 C 809 598, 793 603, 777 610",
    headPath: "M 788 601 L 776 610 L 790 615",
  },
  {
    key: "globe",
    doorId: "globe",
    text: "5 countries lived, 30+ visited",
    textX: 1188,
    textY: 442,
    rotate: 2.4,
    textAnchor: "middle",
    shaftPath: "M 1196 454 C 1201 466, 1200 478, 1203 492",
    headPath: "M 1194 483 L 1203 493 L 1210 481",
  },
  {
    key: "notebook",
    doorId: "notebook",
    text: "notes to self",
    textX: 1094,
    textY: 792,
    rotate: -1.8,
    textAnchor: "middle",
    shaftPath: "M 1094 774 C 1091 765, 1088 756, 1085 745",
    headPath: "M 1079 756 L 1085 744 L 1094 754",
  },
];

interface MarginNotesOverlayProps {
  /** Night mode uses warm off-white (#EDE6D6, ~80% opacity); day mode uses graphite (#3A3A36) */
  isNight: boolean;
  /** Top-bar "notes on/off" toggle */
  notesPinnedOn: boolean;
  /** True during the one-time 8s idle reveal on first visit (fades after 4s) */
  idlePreviewVisible: boolean;
  /** Desktop hovered/focused note key(s) */
  hoveredNoteKeys: MarginNoteKey[];
  /** Disable hover notes on mobile (shown via "notes" toggle only) */
  isMobile: boolean;
  /** Hide overlay while zoomed into an object or while pull-chain intro is dark */
  hidden: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Hand-drawn SVG margin annotations over the 16:9 painted desk stage.
 * Motion spec:
 * - stroke-dashoffset 100% -> 0 over 600ms power2.out (cubic-bezier(0.25, 1, 0.5, 1))
 * - text opacity 0 -> 1 starting 150ms after path draw begins
 * - reduced motion: notes appear instantly
 */
export default function MarginNotesOverlay({
  isNight,
  notesPinnedOn,
  idlePreviewVisible,
  hoveredNoteKeys,
  isMobile,
  hidden,
  prefersReducedMotion,
}: MarginNotesOverlayProps) {
  if (hidden) return null;

  const strokeColor = isNight ? "#EDE6D6" : "#3A3A36";
  const groupOpacity = isNight ? 0.84 : 0.88;

  return (
    <svg
      viewBox="0 0 1600 900"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-[18] overflow-visible"
    >
      <defs>
        {/* Subtle organic ink-edge displacement so strokes have slightly varied hand-drawn width */}
        <filter id="hand-ink-wobble" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.045"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.15"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>

      {MARGIN_NOTES.map((note) => {
        const isHoverActive =
          !isMobile && hoveredNoteKeys.includes(note.key);
        const isVisible =
          notesPinnedOn || idlePreviewVisible || isHoverActive;

        return (
          <g
            key={note.key}
            style={{
              opacity: isVisible ? groupOpacity : 0,
              transition: prefersReducedMotion
                ? "none"
                : isVisible
                ? "opacity 120ms linear"
                : "opacity 280ms ease-out",
            }}
          >
            {/* Slightly wobbly hand-drawn arrow shaft */}
            <path
              d={note.shaftPath}
              fill="none"
              stroke={strokeColor}
              strokeWidth={1.85}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              filter="url(#hand-ink-wobble)"
              style={{
                strokeDasharray: 1,
                strokeDashoffset: isVisible ? 0 : 1,
                transition: prefersReducedMotion
                  ? "none"
                  : isVisible
                  ? "stroke-dashoffset 600ms cubic-bezier(0.25, 1, 0.5, 1)"
                  : "stroke-dashoffset 220ms ease-in",
              }}
            />

            {/* Hand-drawn arrowhead (finishes at the tail end of the 600ms draw) */}
            <path
              d={note.headPath}
              fill="none"
              stroke={strokeColor}
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              filter="url(#hand-ink-wobble)"
              style={{
                strokeDasharray: 1,
                strokeDashoffset: isVisible ? 0 : 1,
                transition: prefersReducedMotion
                  ? "none"
                  : isVisible
                  ? "stroke-dashoffset 260ms cubic-bezier(0.25, 1, 0.5, 1) 340ms"
                  : "stroke-dashoffset 140ms ease-in",
              }}
            />

            {/* Handwritten note in Gochi Hand, appearing 150ms after path draw starts */}
            <g
              transform={`translate(${note.textX} ${note.textY}) rotate(${note.rotate})`}
              style={{
                opacity: isVisible ? 1 : 0,
                transition: prefersReducedMotion
                  ? "none"
                  : isVisible
                  ? "opacity 360ms cubic-bezier(0.25, 1, 0.5, 1) 150ms"
                  : "opacity 200ms ease-out",
              }}
            >
              <text
                x={0}
                y={0}
                fill={strokeColor}
                textAnchor={note.textAnchor ?? "start"}
                style={{
                  fontFamily: "var(--font-hand), cursive",
                  fontSize: "20px",
                  letterSpacing: "0.01em",
                  paintOrder: "stroke",
                  stroke: isNight
                    ? "rgba(8, 12, 20, 0.55)"
                    : "rgba(248, 243, 232, 0.88)",
                  strokeWidth: isNight ? "2.8px" : "3.8px",
                  strokeLinejoin: "round",
                }}
              >
                {note.text}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
