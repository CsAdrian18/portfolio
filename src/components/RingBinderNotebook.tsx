"use client";

import React, { useState, useRef, useEffect } from "react";
import { PORTFOLIO, NotebookEntry, isFilledValue } from "@/content/portfolio";

export interface PolaroidPhoto {
  src: string;
  caption: string;
}

interface RingBinderNotebookProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  polaroids?: PolaroidPhoto[];
  onPlayPageFlip?: () => void;
  onPrevDoor: () => void;
  onNextDoor: () => void;
  onClose: () => void;
}

/** Torn top edge SVG clip/decoration for pinned notebook note sheets */
function TornSheetCard({
  entry,
  index,
  compact = false,
  onClick,
}: {
  entry: NotebookEntry;
  index: number;
  compact?: boolean;
  onClick?: () => void;
}) {
  const tilts = ["-0.8deg", "0.7deg", "-0.5deg"];
  const tilt = tilts[index % tilts.length];

  return (
    <div
      onClick={onClick}
      style={{ transform: `rotate(${tilt})` }}
      className={`relative bg-[#FBF7EE] border border-[#D8CCB6] rounded-b-md shadow-[0_6px_14px_rgba(18,15,10,0.12)] ${
        compact ? "px-3.5 pt-3 pb-2.5" : "px-4 pt-4 pb-3.5"
      } ${
        onClick
          ? "cursor-pointer hover:shadow-[0_10px_20px_rgba(18,15,10,0.18)] transition-shadow"
          : ""
      }`}
    >
      {/* Serrated torn-paper top edge */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(circle at 6px 0px, transparent 4px, #FBF7EE 4.5px)",
          backgroundSize: "12px 6px",
        }}
        className="absolute -top-[5px] inset-x-0 h-[6px]"
      />

      {/* Translucent masking tape tab at top center */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3 bg-[#E9D9A8]/65 border border-[#D5C38D]/60 rotate-[-1.5deg]"
      />

      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-hand text-sm text-[#8C4F27] tracking-wide">
          #{index + 1} · {entry.tag}
        </span>
      </div>

      <h4
        className={`font-serif text-ink leading-snug ${
          compact ? "text-base sm:text-lg" : "text-xl sm:text-2xl mb-1.5"
        }`}
      >
        {entry.title}
      </h4>

      <p
        className={`text-ink/85 leading-relaxed ${
          compact ? "text-[11.5px] line-clamp-2 mt-0.5" : "text-xs sm:text-sm"
        }`}
      >
        {entry.note}
      </p>
    </div>
  );
}

/**
 * Two-page ring-binder spread for the desk notebook (#notes).
 * - Left page: "About" in handwriting heading + plain text body (+ real polaroid slots hidden until added)
 * - Right page: Adrian's 3 notes entries as torn notebook sheets
 * - CSS 3D rotateY (0 -> -180deg, perspective 1600px, backface-visibility hidden, 600ms power2.inOut)
 *   flipping between Spread 1 (About + 3 torn sheets) and Spread 2 (Expanded torn-sheet reading view).
 */
export default function RingBinderNotebook({
  isMobile,
  prefersReducedMotion,
  polaroids = [],
  onPlayPageFlip,
  onPrevDoor,
  onNextDoor,
  onClose,
}: RingBinderNotebookProps) {
  const [spreadIdx, setSpreadIdx] = useState<0 | 1>(0);
  const [flipState, setFlipState] = useState<
    "idle" | "flipping-next" | "flipping-prev"
  >("idle");
  const [focusedNoteIdx, setFocusedNoteIdx] = useState<number>(0);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const validPolaroids = polaroids.filter((p) => isFilledValue(p.src));
  const entries = PORTFOLIO.notebook.entries;

  const triggerSpreadFlip = (targetSpread: 0 | 1, noteIndex?: number) => {
    if (noteIndex !== undefined) {
      setFocusedNoteIdx(noteIndex);
    }
    if (targetSpread === spreadIdx || flipState !== "idle") return;

    onPlayPageFlip?.();

    if (prefersReducedMotion || isMobile) {
      setSpreadIdx(targetSpread);
      return;
    }

    const dir = targetSpread > spreadIdx ? "flipping-next" : "flipping-prev";
    setFlipState(dir);

    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    flipTimerRef.current = setTimeout(() => {
      setSpreadIdx(targetSpread);
      setFlipState("idle");
    }, 600);
  };

  const renderLeftPage = (spread: 0 | 1) => {
    if (spread === 0) {
      return (
        <div className="flex flex-col justify-between h-full">
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <div>
                <h2 className="font-hand text-3xl sm:text-4xl text-[#1C2434] leading-none">
                  About
                </h2>
                <svg
                  viewBox="0 0 120 8"
                  aria-hidden="true"
                  className="w-24 h-2 mt-0.5 text-[#A4502F]/75"
                >
                  <path
                    d="M 2 5 C 34 2, 78 7, 118 3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="font-mono text-[10.5px] text-inkMuted">
                p. 01
              </span>
            </div>

            <div className="space-y-2.5 text-xs sm:text-[13px] text-ink/90 leading-relaxed mt-3">
              {PORTFOLIO.about.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Real polaroid photos slot — strictly hidden until real /public/photos/polaroid-*.jpg entries exist */}
            {validPolaroids.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {validPolaroids.map((photo, i) => (
                  <figure
                    key={photo.src}
                    style={{
                      transform: `rotate(${i % 2 === 0 ? "-2deg" : "1.8deg"})`,
                    }}
                    className="w-28 bg-white p-1.5 pb-4 shadow-md border border-black/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      className="w-full aspect-square object-cover block"
                    />
                    {isFilledValue(photo.caption) && (
                      <figcaption className="font-hand text-[11px] text-ink/85 text-center mt-1 leading-tight">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 mt-4 border-t border-ink/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-inkMuted">
            <span className="font-hand text-sm text-[#6E492D]">
              Panama · Germany · Nigeria · Saudi · Spain → FL
            </span>
          </div>
        </div>
      );
    }

    // Spread 1 Left Page: Expanded torn-sheet reading view
    const activeEntry = entries[focusedNoteIdx] ?? entries[0];
    return (
      <div className="flex flex-col justify-between h-full">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-hand text-2xl text-[#1C2434]">
              Desk notes — close-up
            </span>
            <span className="font-mono text-[10.5px] text-inkMuted">p. 03</span>
          </div>

          <TornSheetCard entry={activeEntry} index={focusedNoteIdx} />

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            {entries.map((e, i) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setFocusedNoteIdx(i)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  i === focusedNoteIdx
                    ? "bg-[#1C2434] text-paperStock"
                    : "bg-black/8 hover:bg-black/15 text-ink"
                }`}
              >
                Note 0{i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 mt-4 border-t border-ink/15 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => triggerSpreadFlip(0)}
            className="px-3 py-1 rounded bg-[#E5D9C3] hover:bg-[#D9CCB2] text-ink font-medium transition-colors"
          >
            ← Flip back to About
          </button>
        </div>
      </div>
    );
  };

  const renderRightPage = (spread: 0 | 1) => {
    if (spread === 0) {
      return (
        <div className="flex flex-col justify-between h-full">
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2.5">
              <h3 className="font-hand text-2xl sm:text-3xl text-[#1C2434] leading-none">
                Notes to self
              </h3>
              <span className="font-mono text-[10.5px] text-inkMuted">
                p. 02 · 3 sheets
              </span>
            </div>

            <div className="space-y-3 mt-2">
              {entries.map((entry, idx) => (
                <TornSheetCard
                  key={entry.id}
                  entry={entry}
                  index={idx}
                  compact
                  onClick={() => triggerSpreadFlip(1, idx)}
                />
              ))}
            </div>
          </div>

          <div className="pt-2.5 mt-3 border-t border-ink/15 flex items-center justify-between gap-2 text-xs">
            <span className="font-hand text-sm text-inkMuted">
              click a sheet or flip page
            </span>
            <button
              type="button"
              onClick={() => triggerSpreadFlip(1, 0)}
              className="min-h-[30px] px-3 py-1 rounded bg-[#1C2434] hover:bg-[#283349] text-paperStock font-medium transition-colors"
            >
              Flip page →
            </button>
          </div>
        </div>
      );
    }

    // Spread 1 Right Page: All 3 notes quick index + studio log
    return (
      <div className="flex flex-col justify-between h-full">
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <h3 className="font-hand text-2xl sm:text-3xl text-[#1C2434] leading-none">
              All 3 sheets
            </h3>
            <span className="font-mono text-[10.5px] text-inkMuted">p. 04</span>
          </div>

          <div className="space-y-2.5 mt-2">
            {entries.map((entry, idx) => {
              const selected = idx === focusedNoteIdx;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setFocusedNoteIdx(idx)}
                  className={`w-full text-left p-2.5 rounded-md border transition-colors ${
                    selected
                      ? "bg-[#EFE4CE] border-[#9E6B3B] shadow-sm"
                      : "bg-[#FAF5E9]/80 hover:bg-[#EFE4CE]/60 border-[#D8CCB6]"
                  }`}
                >
                  <div className="font-hand text-xs text-[#8C4F27]">
                    0{idx + 1} · {entry.tag}
                  </div>
                  <div className="font-serif text-base text-ink leading-snug">
                    {entry.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2.5 mt-3 border-t border-ink/15 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => triggerSpreadFlip(0)}
            className="min-h-[30px] px-3 py-1 rounded bg-[#E5D9C3] hover:bg-[#D9CCB2] text-ink font-medium transition-colors"
          >
            ← Prev spread
          </button>
          <span className="font-mono text-[10.5px] text-inkMuted">
            Spread 2 / 2
          </span>
        </div>
      </div>
    );
  };

  if (isMobile) {
    return (
      <div className="rounded-2xl bg-[#201A17] p-2.5 border border-[#453932] shadow-2xl">
        <div className="notebook-rules rounded-xl text-ink p-4 border border-[#D6CBB4] space-y-4">
          {renderLeftPage(spreadIdx)}
          <div className="flex items-center justify-center gap-4 py-1">
            {[0, 1, 2].map((ring) => (
              <span
                key={ring}
                aria-hidden="true"
                className="w-6 h-2 rounded-full bg-gradient-to-b from-[#D7D2C8] via-[#8E887E] to-[#C8C2B8] border border-black/30 shadow-sm"
              />
            ))}
          </div>
          {renderRightPage(spreadIdx)}
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Open ring-binder notebook"
      onClick={(e) => e.stopPropagation()}
      className="w-[820px] max-w-[90vw] rounded-[20px] bg-[#1F1916] p-3 sm:p-3.5 border-2 border-[#3E322C] shadow-[0_28px_65px_rgba(3,5,12,0.82),0_4px_14px_rgba(0,0,0,0.5)] pointer-events-auto"
    >
      {/* Stacked pages depth edge + Two-page spread with 1600px 3D perspective */}
      <div
        style={{ perspective: "1600px" }}
        className="relative grid grid-cols-2 rounded-[13px] bg-[#E3D7C1] p-[3px] shadow-inner"
      >
        {/* LEFT BINDER PAGE */}
        <div className="notebook-rules relative min-h-[430px] rounded-l-[11px] pt-5 pb-4 pl-6 pr-8 text-ink border-r border-[#CFC2AA] shadow-[inset_-14px_0_22px_rgba(45,35,22,0.08)] overflow-hidden">
          {/* Subtle bottom-left page curl */}
          <span
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(45deg, rgba(175,158,132,0.45) 0%, rgba(255,252,245,0.85) 48%, transparent 54%)",
            }}
            className="pointer-events-none absolute bottom-0 left-0 w-7 h-7 rounded-bl-[10px]"
          />

          {/* Left inner punched ring holes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 bottom-12 right-2.5 flex flex-col justify-between"
          >
            {[0, 1, 2].map((hole) => (
              <span
                key={hole}
                className="w-3 h-3 rounded-full bg-[#1F1916] border border-black/25 shadow-inner"
              />
            ))}
          </div>

          {renderLeftPage(
            flipState === "flipping-prev" ? 0 : spreadIdx
          )}
        </div>

        {/* RIGHT BINDER PAGE */}
        <div className="notebook-rules relative min-h-[430px] rounded-r-[11px] pt-5 pb-4 pl-8 pr-6 text-ink shadow-[inset_14px_0_22px_rgba(45,35,22,0.08)] overflow-hidden">
          {/* Subtle bottom-right page curl */}
          <span
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(315deg, rgba(175,158,132,0.48) 0%, rgba(255,252,245,0.88) 48%, transparent 54%)",
            }}
            className="pointer-events-none absolute bottom-0 right-0 w-7 h-7 rounded-br-[10px]"
          />

          {/* Right inner punched ring holes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 bottom-12 left-2.5 flex flex-col justify-between"
          >
            {[0, 1, 2].map((hole) => (
              <span
                key={hole}
                className="w-3 h-3 rounded-full bg-[#1F1916] border border-black/25 shadow-inner"
              />
            ))}
          </div>

          {renderRightPage(
            flipState === "flipping-next" ? 1 : spreadIdx
          )}
        </div>

        {/* 3D FLIPPING SHEET LEAF (600ms power2.inOut rotateY 0 -> -180deg, backface-visibility hidden) */}
        {flipState !== "idle" && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            style={{
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
              animation:
                flipState === "flipping-next"
                  ? "binderFlipForward 600ms cubic-bezier(0.45, 0, 0.55, 1) forwards"
                  : "binderFlipBackward 600ms cubic-bezier(0.45, 0, 0.55, 1) forwards",
            }}
            className="pointer-events-none absolute top-[3px] bottom-[3px] left-1/2 right-[3px] z-20"
          >
            {/* Front face of turning sheet */}
            <div
              style={{ backfaceVisibility: "hidden" }}
              className="notebook-rules absolute inset-0 rounded-r-[11px] pt-5 pb-4 pl-8 pr-6 text-ink border border-[#CFC2AA] shadow-[-8px_0_24px_rgba(15,12,8,0.22)] overflow-hidden"
            >
              {renderRightPage(0)}
            </div>

            {/* Back face of turning sheet */}
            <div
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
              className="notebook-rules absolute inset-0 rounded-l-[11px] pt-5 pb-4 pl-6 pr-8 text-ink border border-[#CFC2AA] shadow-[8px_0_24px_rgba(15,12,8,0.22)] overflow-hidden"
            >
              {renderLeftPage(1)}
            </div>
          </div>
        )}

        {/* CENTER 3-RING METALLIC BINDER CLASPS */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 bottom-12 left-1/2 -translate-x-1/2 z-30 flex flex-col justify-between"
        >
          {[0, 1, 2].map((ring) => (
            <div key={ring} className="relative w-9 h-3.5 flex items-center">
              <span className="w-full h-2.5 rounded-full bg-gradient-to-r from-[#7A756D] via-[#EAE5DC] to-[#6E6961] border border-black/35 shadow-[0_2px_4px_rgba(0,0,0,0.45)]" />
            </div>
          ))}
        </div>
      </div>

      {/* Binder Bottom Bar: Spread indicator + Desk navigation */}
      <div className="mt-2.5 px-2 flex flex-wrap items-center justify-between gap-2 text-xs text-creamMuted">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevDoor}
            className="min-h-[30px] px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-cream transition-colors"
          >
            Previous item
          </button>
          <button
            type="button"
            onClick={onNextDoor}
            className="min-h-[30px] px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-cream transition-colors"
          >
            Next item
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-creamMuted/80 hidden sm:inline">
            Spread {spreadIdx + 1} of 2
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[30px] px-3.5 py-1 rounded-md bg-amber hover:bg-amberBright text-night font-semibold transition-colors"
          >
            Back to desk
          </button>
        </div>
      </div>
    </div>
  );
}
