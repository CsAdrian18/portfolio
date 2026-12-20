"use client";

import React, { useState } from "react";
import { DeskObjectId } from "@/content/portfolio";

export type KeycapCode =
  | "P"
  | "H"
  | "M"
  | "W"
  | "E"
  | "N"
  | "G"
  | "B"
  | "C"
  | "Esc";

export interface KeycapItem {
  code: KeycapCode;
  label: string;
  doorId?: DeskObjectId;
  isAccent?: boolean;
  /** Matching key center (%) on the 16:9 painted 75% white/navy/gold keyboard */
  paintedX: number;
  paintedY: number;
}

export const KEYCAP_ITEMS: KeycapItem[] = [
  {
    code: "P",
    label: "Projects",
    doorId: "monitor",
    paintedX: 52.3,
    paintedY: 75.3,
  },
  {
    code: "H",
    label: "Homelab",
    doorId: "homelab",
    paintedX: 49.2,
    paintedY: 76.2,
  },
  {
    code: "M",
    label: "MajorHub",
    doorId: "phone",
    paintedX: 50.5,
    paintedY: 77.1,
  },
  {
    code: "W",
    label: "Work",
    doorId: "badge",
    paintedX: 44.8,
    paintedY: 75.3,
  },
  {
    code: "E",
    label: "Education",
    doorId: "frames",
    paintedX: 45.7,
    paintedY: 75.3,
  },
  {
    code: "N",
    label: "Notes",
    doorId: "notebook",
    paintedX: 49.6,
    paintedY: 77.1,
  },
  {
    code: "G",
    label: "Globe",
    doorId: "globe",
    paintedX: 48.2,
    paintedY: 76.2,
  },
  {
    code: "B",
    label: "BA5",
    doorId: "hoodie",
    paintedX: 48.6,
    paintedY: 77.1,
  },
  {
    code: "C",
    label: "Contact",
    doorId: "mug",
    paintedX: 46.6,
    paintedY: 77.1,
  },
  {
    code: "Esc",
    label: "Back",
    isAccent: true,
    paintedX: 43.2,
    paintedY: 73.8,
  },
];

interface PaintedKeyboardGlowProps {
  pressedKey: KeycapCode | null;
  prefersReducedMotion: boolean;
}

/**
 * Renders on #desk-painted-stage so the matching key on the painted white/navy/gold
 * keyboard glows softly (opacity 0 -> 0.6 -> 0, 90ms in / 140ms out) when pressed.
 */
export function PaintedKeyboardGlow({
  pressedKey,
  prefersReducedMotion,
}: PaintedKeyboardGlowProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[19]"
    >
      {KEYCAP_ITEMS.map((item) => {
        const isGlowing = pressedKey === item.code;
        return (
          <span
            key={item.code}
            style={{
              left: `${item.paintedX}%`,
              top: `${item.paintedY}%`,
              width: "1.35%",
              height: "1.45%",
              transform: "translate(-50%, -50%)",
              opacity: isGlowing ? 0.6 : 0,
              background: item.isAccent
                ? "radial-gradient(circle, rgba(255,221,148,0.98) 0%, rgba(232,169,81,0.72) 52%, rgba(232,169,81,0) 100%)"
                : "radial-gradient(circle, rgba(255,234,185,0.95) 0%, rgba(232,169,81,0.68) 54%, rgba(232,169,81,0) 100%)",
              boxShadow: isGlowing
                ? "0 0 14px 4px rgba(232, 169, 81, 0.55)"
                : "none",
              transition: prefersReducedMotion
                ? "none"
                : isGlowing
                ? "opacity 90ms cubic-bezier(0.2, 0.8, 0.2, 1)"
                : "opacity 140ms cubic-bezier(0.2, 0.8, 0.2, 1)",
            }}
            className="absolute rounded-[3px]"
          />
        );
      })}
    </div>
  );
}

interface KeycapDockProps {
  activeDoorId: DeskObjectId | null;
  resumeOpen: boolean;
  pressedKey: KeycapCode | null;
  prefersReducedMotion: boolean;
  onActivateKey: (item: KeycapItem) => void;
  onPressChange?: (code: KeycapCode | null) => void;
  onHoverDoor?: (doorId: DeskObjectId | null) => void;
}

/**
 * Tactile 3D mechanical keycap dock matching Adrian's painted white/navy/gold keyboard.
 * - White PBT keycaps (#F4EFE6) with crisp deep-navy legends (#182642)
 * - Gold accent Esc key (#E8A951)
 * - Motion spec: translateY 0 -> 3px -> 0, shadow 6px -> 2px -> 6px,
 *   90ms down / 140ms up, cubic-bezier(.2,.8,.2,1). Reduced motion: color change only.
 * - Mobile: horizontally scrollable row, >= 44px keys.
 */
export default function KeycapDock({
  activeDoorId,
  resumeOpen,
  pressedKey,
  prefersReducedMotion,
  onActivateKey,
  onPressChange,
  onHoverDoor,
}: KeycapDockProps) {
  const [hoveredCode, setHoveredCode] = useState<KeycapCode | null>(null);
  const canGoBack = Boolean(activeDoorId) || resumeOpen;

  return (
    <nav
      aria-label="Desk keyboard navigation dock"
      className="fixed bottom-2.5 inset-x-0 z-40 flex justify-center px-2.5 pointer-events-none"
    >
      <div
        className="pointer-events-auto relative max-w-full overflow-x-auto sm:overflow-visible no-scrollbar rounded-2xl bg-[#11192B]/92 border border-[#283655] px-2 py-2 pb-[11px] shadow-[0_18px_38px_rgba(3,6,14,0.78),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
          {KEYCAP_ITEMS.map((item) => {
            const isPressed = pressedKey === item.code;
            const isCurrent =
              Boolean(item.doorId) &&
              activeDoorId === item.doorId &&
              !resumeOpen;
            const isHovered = hoveredCode === item.code;
            const isEscIdle = item.code === "Esc" && !canGoBack;

            // 3D keycap skirt + drop shadow (6px -> 2px -> 6px)
            const whiteRestShadow = isCurrent
              ? "0 6px 0 #C89B54, 0 8px 14px rgba(5, 8, 15, 0.55), 0 0 12px rgba(232, 169, 81, 0.42)"
              : "0 6px 0 #BFB6A4, 0 8px 14px rgba(5, 8, 15, 0.52)";
            const whitePressedShadow =
              "0 2px 0 #BFB6A4, 0 3px 6px rgba(5, 8, 15, 0.45)";

            const goldRestShadow =
              "0 6px 0 #B37928, 0 8px 14px rgba(5, 8, 15, 0.55)";
            const goldPressedShadow =
              "0 2px 0 #B37928, 0 3px 6px rgba(5, 8, 15, 0.45)";

            const boxShadow = prefersReducedMotion
              ? item.isAccent
                ? goldRestShadow
                : whiteRestShadow
              : item.isAccent
              ? isPressed
                ? goldPressedShadow
                : goldRestShadow
              : isPressed
              ? whitePressedShadow
              : whiteRestShadow;

            const translateY =
              !prefersReducedMotion && isPressed ? "translateY(3px)" : "translateY(0px)";

            const transitionTiming = prefersReducedMotion
              ? "background-color 100ms linear, border-color 100ms linear"
              : isPressed
              ? "transform 90ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 90ms cubic-bezier(0.2, 0.8, 0.2, 1)"
              : "transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 140ms cubic-bezier(0.2, 0.8, 0.2, 1)";

            return (
              <div key={item.code} className="relative flex flex-col items-center">
                {/* Hover shortcut pill showing the letter explicitly on hover */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none hidden sm:inline-flex items-center gap-1 absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-md bg-[#0B101D]/95 border border-amber/60 text-[10px] font-mono text-cream shadow-md transition-opacity duration-150 ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <span className="text-amber font-semibold">[{item.code}]</span>
                  <span>{item.label}</span>
                </span>

                <button
                  type="button"
                  aria-label={`${item.label} (shortcut ${item.code})`}
                  aria-current={isCurrent ? "true" : undefined}
                  onMouseEnter={() => {
                    setHoveredCode(item.code);
                    if (item.doorId && onHoverDoor) {
                      onHoverDoor(item.doorId);
                    }
                  }}
                  onMouseLeave={() => {
                    setHoveredCode((prev) =>
                      prev === item.code ? null : prev
                    );
                    onPressChange?.(null);
                    if (item.doorId && onHoverDoor) {
                      onHoverDoor(null);
                    }
                  }}
                  onPointerDown={() => onPressChange?.(item.code)}
                  onPointerUp={() => onPressChange?.(null)}
                  onPointerCancel={() => onPressChange?.(null)}
                  onFocus={() => setHoveredCode(item.code)}
                  onBlur={() =>
                    setHoveredCode((prev) =>
                      prev === item.code ? null : prev
                    )
                  }
                  onClick={() => onActivateKey(item)}
                  style={{
                    transform: translateY,
                    boxShadow,
                    transition: transitionTiming,
                  }}
                  className={`group relative min-w-[48px] sm:min-w-[56px] min-h-[44px] px-2 sm:px-2.5 py-1 rounded-[9px] border flex flex-col items-start justify-between select-none cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber focus-visible:outline-offset-2 ${
                    item.isAccent
                      ? isPressed
                        ? "bg-[#DF9E42] border-[#C9872D] text-[#141E33]"
                        : "bg-[#E8A951] hover:bg-[#EFB562] border-[#F6CA83] text-[#141E33]"
                      : isCurrent || (prefersReducedMotion && isPressed)
                      ? "bg-[#FFF7E6] border-amber text-[#15233E]"
                      : "bg-[#F4EFE6] hover:bg-[#FAF6EE] border-[#FFFDF9] text-[#182642]"
                  } ${isEscIdle ? "opacity-75" : "opacity-100"}`}
                >
                  {/* Sculpted top dish inner bevel */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-[2px] rounded-[6px] border ${
                      item.isAccent
                        ? "border-white/25 bg-gradient-to-b from-white/12 to-transparent"
                        : "border-[#E3DDD0] bg-gradient-to-b from-white/70 to-[#EDE6D8]/40"
                    }`}
                  />

                  {/* Top row: key letter legend + active switch LED */}
                  <span className="relative z-10 w-full flex items-center justify-between gap-1 leading-none">
                    <span
                      className={`font-mono text-[11px] sm:text-xs font-bold tracking-tight ${
                        item.isAccent ? "text-[#141E33]" : "text-[#182642]"
                      }`}
                    >
                      {item.code}
                    </span>
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-amber shadow-[0_0_6px_rgba(232,169,81,0.95)]"
                      />
                    )}
                  </span>

                  {/* Bottom row: concise destination label */}
                  <span
                    className={`relative z-10 font-sans text-[10px] sm:text-[10.5px] font-semibold tracking-tight leading-none mt-1 ${
                      item.isAccent
                        ? "text-[#141E33]/90"
                        : isHovered || isCurrent
                        ? "text-[#101B33]"
                        : "text-[#243558]/88"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
