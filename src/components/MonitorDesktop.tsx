"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PORTFOLIO, ProjectItem, isFilledValue } from "@/content/portfolio";
import { DeskPresence } from "@/lib/presence";

export type DesktopAppId =
  | "sentinel-id"
  | "majorhub"
  | "tolu"
  | "homelab"
  | "willtech"
  | "built-after-5"
  | "about"
  | "resume-win"
  | "contact"
  | "notes"
  | "trash";

interface DesktopIconDef {
  id: DesktopAppId;
  label: string;
  windowTitle: string;
  column: 1 | 2;
}

interface OpenWindowState {
  id: DesktopAppId;
  z: number;
  minimized: boolean;
  x: number;
  y: number;
}

export interface MonitorDesktopProps {
  initialWindowId?: DesktopAppId | null;
  navigationSignal?: { appId: DesktopAppId | null; nonce: number };
  isEmbedded: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  presence: DeskPresence | null;
  onExitToRoom: () => void;
  onOpenPrintableResume?: () => void;
}

const DESKTOP_ICONS: DesktopIconDef[] = [
  // Column 1: Projects in exact required site order (BA5 last)
  {
    id: "sentinel-id",
    label: "Sentinel ID",
    windowTitle: "Sentinel ID",
    column: 1,
  },
  {
    id: "majorhub",
    label: "MajorHub",
    windowTitle: "MajorHub",
    column: 1,
  },
  {
    id: "tolu",
    label: "Tolu",
    windowTitle: "Tolu",
    column: 1,
  },
  {
    id: "homelab",
    label: "Homelab",
    windowTitle: "Homelab",
    column: 1,
  },
  {
    id: "willtech",
    label: "Willtech site",
    windowTitle: "Willtech site",
    column: 1,
  },
  {
    id: "built-after-5",
    label: "BA5",
    windowTitle: "BA5",
    column: 1,
  },
  // Column 2: About, Résumé, Contact + 2 small touches (Notes, Trash)
  {
    id: "about",
    label: "About",
    windowTitle: "About",
    column: 2,
  },
  {
    id: "resume-win",
    label: "Résumé",
    windowTitle: "Résumé",
    column: 2,
  },
  {
    id: "contact",
    label: "Contact",
    windowTitle: "Contact",
    column: 2,
  },
  {
    id: "notes",
    label: "Notes",
    windowTitle: "Notes",
    column: 2,
  },
  {
    id: "trash",
    label: "Trash",
    windowTitle: "Trash · things that didn't work",
    column: 2,
  },
];

/**
 * Original object icons crafted specifically for Adrian's studio desktop.
 * Each icon depicts a distinct physical object from the projects or desk.
 * Zero emoji, zero generic line-icon sets, zero OS folder clones.
 */
function DesktopObjectIcon({
  id,
  size = 38,
}: {
  id: DesktopAppId;
  size?: number;
}) {
  switch (id) {
    case "sentinel-id":
      // Hardware identity access keycard with brass contact chip & emerald status LED
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="9"
            y="6"
            width="26"
            height="33"
            rx="4"
            fill="#1D2A3F"
            stroke="#8CA2C4"
            strokeWidth="1.4"
          />
          <rect x="17" y="9.5" width="10" height="2.6" rx="1.3" fill="#0B101B" />
          <rect
            x="13"
            y="16"
            width="8.5"
            height="7"
            rx="1.5"
            fill="#E2A856"
            stroke="#F6D08E"
            strokeWidth="0.9"
          />
          <path
            d="M15.8 16V23M18.7 16V23M13 19.5H21.5"
            stroke="#7A5218"
            strokeWidth="0.8"
          />
          <circle cx="28.5" cy="19.5" r="2.3" fill="#36D399" />
          <rect x="13" y="27" width="18" height="2.2" rx="1.1" fill="#9EB3D4" />
          <rect x="13" y="31.5" width="12" height="2.2" rx="1.1" fill="#5D7498" />
        </svg>
      );

    case "majorhub":
      // Collegiate field guide hardcover booklet with bookmark ribbon
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="9"
            y="6"
            width="26"
            height="32"
            rx="3"
            fill="#244736"
            stroke="#94B49F"
            strokeWidth="1.3"
          />
          <rect x="9" y="6" width="5.5" height="32" rx="1.5" fill="#183124" />
          <path d="M26 6V16L28.8 13.8L31.5 16V6H26Z" fill="#C9643B" />
          <rect
            x="17.5"
            y="18"
            width="13.5"
            height="11"
            rx="1.5"
            fill="#F3EBDD"
          />
          <rect x="19.5" y="20.8" width="9.5" height="1.8" rx="0.9" fill="#244736" />
          <rect x="19.5" y="24.2" width="6.8" height="1.8" rx="0.9" fill="#B8823B" />
        </svg>
      );

    case "tolu":
      // Mini Raspberry Pi cyberdeck screen with Tolu's glowing coral/teal face orb
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 31.5H36L38 36.5H6L8 31.5Z"
            fill="#2A3241"
            stroke="#6C7890"
            strokeWidth="1.2"
          />
          <rect x="11" y="32.5" width="22" height="2" rx="1" fill="#4E9F6E" />
          <rect
            x="8"
            y="9"
            width="28"
            height="22"
            rx="3"
            fill="#111723"
            stroke="#7383A0"
            strokeWidth="1.4"
          />
          <circle cx="22" cy="20" r="7.2" fill="#D95F76" fillOpacity="0.28" />
          <circle
            cx="22"
            cy="20"
            r="5.6"
            fill="#E06C82"
            stroke="#FF9EB0"
            strokeWidth="1"
          />
          <circle cx="19.8" cy="19.2" r="1.05" fill="#FFF7F8" />
          <circle cx="24.2" cy="19.2" r="1.05" fill="#FFF7F8" />
          <path
            d="M20 22.1C20.9 23.1 23.1 23.1 24 22.1"
            stroke="#FFF7F8"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "homelab":
      // Finned black-and-copper ZimaBoard single-board server with status LEDs
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="5"
            y="13"
            width="34"
            height="19"
            rx="2.5"
            fill="#1B202B"
            stroke="#8A93A6"
            strokeWidth="1.3"
          />
          {[9, 13, 17, 21, 25, 29, 33].map((x) => (
            <rect
              key={x}
              x={x}
              y="14.5"
              width="2"
              height="10.5"
              rx="0.7"
              fill="#353E50"
            />
          ))}
          <rect x="6.5" y="26.5" width="31" height="4" rx="1" fill="#A66A38" />
          <circle cx="10" cy="28.5" r="1.2" fill="#36D399" />
          <circle cx="14" cy="28.5" r="1.2" fill="#F2B857" />
          <rect x="27" y="27.3" width="4" height="2.4" rx="0.5" fill="#141820" />
          <rect x="32.5" y="27.3" width="3.5" height="2.4" rx="0.5" fill="#141820" />
        </svg>
      );

    case "willtech":
      // Folded warm-paper route map card with a 4-station golden path
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 10.5L17 7.5L27 10.5L37 7.5V33.5L27 36.5L17 33.5L7 36.5V10.5Z"
            fill="#F4EFE3"
            stroke="#BFB39C"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M17 7.8V33.2M27 10.8V36.2" stroke="#DCD2BE" strokeWidth="1" />
          <path
            d="M11 29C15.5 27.5 18.5 23.5 22 21.5C25.5 19.5 28.5 16 33 14"
            stroke="#C98A2C"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="11" cy="29" r="2.1" fill="#1A2639" />
          <circle cx="18.5" cy="24" r="1.7" fill="#F4EFE3" stroke="#1A2639" strokeWidth="1.3" />
          <circle cx="25.5" cy="19" r="1.7" fill="#F4EFE3" stroke="#1A2639" strokeWidth="1.3" />
          <circle cx="33" cy="14" r="2.5" fill="#D89B28" stroke="#1A2639" strokeWidth="1.3" />
        </svg>
      );

    case "built-after-5":
      // Heavyweight charcoal hoodie on a galvanized steel hanger
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M22 6.5C23.5 6.5 24.4 7.5 24.1 8.8C23.8 9.8 22 10.4 22 11.6M16.5 14L22 11.4L27.5 14"
            stroke="#B8C0CC"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M15.5 13.5L7.5 21.5L11.2 24.5L14.5 20.5V35.5H29.5V20.5L32.8 24.5L36.5 21.5L28.5 13.5C26.5 15.2 24.5 16 22 16C19.5 16 17.5 15.2 15.5 13.5Z"
            fill="#1D1F24"
            stroke="#7A808E"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 13.2C18.2 10.6 20 9.6 22 9.6C24 9.6 25.8 10.6 26.5 13.2"
            fill="#2B2E36"
            stroke="#7A808E"
            strokeWidth="1.1"
          />
          <rect x="18.2" y="21" width="7.6" height="1.7" rx="0.8" fill="#D5CBB8" />
        </svg>
      );

    case "about":
      // Warm ceramic desk mug on a cork coaster (no drink mentioned)
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="20.5" cy="35" rx="11.5" ry="2.6" fill="#A67846" />
          <path
            d="M29 17.5H33.2C35.6 17.5 37.4 19.4 37.4 22C37.4 24.6 35.6 26.5 33.2 26.5H29"
            stroke="#EDE5D5"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect
            x="11"
            y="13"
            width="19"
            height="21"
            rx="3.5"
            fill="#F3ECE0"
            stroke="#C7BCA9"
            strokeWidth="1.3"
          />
          <ellipse cx="20.5" cy="13.5" rx="9.2" ry="2.1" fill="#D7CCBA" />
        </svg>
      );

    case "resume-win":
      // Clipped ivory résumé sheet on a walnut board
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="9"
            y="7"
            width="26"
            height="31"
            rx="3"
            fill="#6B4A2E"
            stroke="#A57D58"
            strokeWidth="1.2"
          />
          <rect x="12" y="10" width="20" height="25.5" rx="1.5" fill="#F7F2E7" />
          <rect
            x="16.5"
            y="5.5"
            width="11"
            height="4.2"
            rx="1.5"
            fill="#D8A148"
            stroke="#8B611E"
            strokeWidth="1"
          />
          <rect x="15" y="14.5" width="9" height="2.1" rx="1" fill="#1E2533" />
          <rect x="15" y="19" width="14" height="1.5" rx="0.75" fill="#7D8594" />
          <rect x="15" y="22.5" width="14" height="1.5" rx="0.75" fill="#7D8594" />
          <rect x="15" y="26" width="11" height="1.5" rx="0.75" fill="#7D8594" />
          <circle cx="27.5" cy="30.5" r="2.3" fill="#C97B3B" />
        </svg>
      );

    case "contact":
      // Warm paper stamped postcard envelope
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="11"
            width="32"
            height="22"
            rx="2.6"
            fill="#EFE4CE"
            stroke="#BFA987"
            strokeWidth="1.3"
          />
          <path
            d="M7 12.2L22 23.2L37 12.2"
            stroke="#B59B74"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="30" y="14.5" width="4.5" height="5.2" rx="0.7" fill="#B5543C" />
          <circle cx="22" cy="22.5" r="3" fill="#9E4731" />
        </svg>
      );

    case "notes":
      // Spiral yellow/cream notepad with a wooden pencil
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="9"
            y="8"
            width="23"
            height="29"
            rx="2.2"
            fill="#F5E6A6"
            stroke="#C9B368"
            strokeWidth="1.3"
          />
          {[12, 16.5, 21, 25.5].map((x) => (
            <rect
              key={x}
              x={x}
              y="5.8"
              width="2.1"
              height="4.4"
              rx="1"
              fill="#7A8291"
            />
          ))}
          <path
            d="M13 16.5H28M13 21.5H28M13 26.5H23"
            stroke="#9C8A4B"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M27.5 31.5L35.5 18.5L38.3 20.2L30.3 33.2L26.8 34.8L27.5 31.5Z"
            fill="#D98B3A"
            stroke="#5D3A17"
            strokeWidth="1"
          />
        </svg>
      );

    case "trash":
      // Wire-mesh desk wastebasket with crumpled paper ball inside
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 13H33L30.2 35.5C30 36.6 29.1 37.4 28 37.4H16C14.9 37.4 14 36.6 13.8 35.5L11 13Z"
            fill="#1D2535"
            stroke="#8E9BB2"
            strokeWidth="1.4"
          />
          <circle cx="19" cy="12" r="3.4" fill="#EFE7D6" />
          <circle cx="25" cy="12.6" r="2.8" fill="#DED3BC" />
          <ellipse
            cx="22"
            cy="13"
            rx="11.5"
            ry="2.2"
            fill="#2B364C"
            stroke="#A5B3CC"
            strokeWidth="1.3"
          />
          <path
            d="M16 17.5L17.2 34M22 17.5V34M28 17.5L26.8 34M13 23H31M14 29H30"
            stroke="#596882"
            strokeWidth="1"
          />
        </svg>
      );
  }
}

/** Dusk scene wallpaper matching the studio room's window palette */
function DuskWindowWallpaper() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id="dusk-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0C1124" />
            <stop offset="28%" stopColor="#1A1D3A" />
            <stop offset="54%" stopColor="#382341" />
            <stop offset="76%" stopColor="#6E343F" />
            <stop offset="91%" stopColor="#B2593D" />
            <stop offset="100%" stopColor="#C97848" />
          </linearGradient>
          <radialGradient id="dusk-afterglow" cx="64%" cy="84%" r="52%">
            <stop offset="0%" stopColor="#E49356" stopOpacity="0.44" />
            <stop offset="55%" stopColor="#9D463C" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#181C38" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#dusk-sky)" />
        <rect width="1600" height="900" fill="url(#dusk-afterglow)" />

        {/* Quiet early-evening stars high in the upper indigo sky */}
        <g fill="#F4EDE0" opacity="0.48">
          <circle cx="230" cy="96" r="1.3" />
          <circle cx="470" cy="142" r="1.1" />
          <circle cx="715" cy="78" r="1.4" />
          <circle cx="980" cy="118" r="1.1" />
          <circle cx="1210" cy="86" r="1.5" />
          <circle cx="1415" cy="154" r="1.1" />
          <circle cx="1310" cy="212" r="0.9" />
          <circle cx="590" cy="196" r="1.0" />
        </g>

        {/* Soft dusk cloud bands near the low horizon */}
        <path
          d="M0 640 Q 280 612, 560 634 T 1140 622 T 1600 642 L 1600 662 L 0 662 Z"
          fill="#4A273B"
          opacity="0.34"
        />
        <path
          d="M180 566 C 340 552, 470 556, 630 566 C 485 574, 325 574, 180 566 Z"
          fill="#7D3D43"
          opacity="0.28"
        />
        <path
          d="M910 538 C 1090 524, 1265 528, 1450 540 C 1275 548, 1085 548, 910 538 Z"
          fill="#8E4644"
          opacity="0.26"
        />

        {/* Distant layered ridge and quiet tree/roofline silhouette */}
        <path
          d="M0 742 C 210 718, 410 726, 630 744 C 860 762, 1150 712, 1390 732 L 1600 746 L 1600 900 L 0 900 Z"
          fill="#1B192E"
        />
        <path
          d="M0 792 L 120 792 L 120 774 L 178 774 L 178 790 L 290 786 C 332 764, 384 766, 422 788 L 620 790 L 620 768 L 686 768 L 686 790 L 890 786 C 942 758, 1015 760, 1062 788 L 1228 788 L 1228 764 L 1296 764 L 1296 788 L 1600 784 L 1600 900 L 0 900 Z"
          fill="#0E1220"
        />
        {/* Tiny warm distant window lights */}
        <g fill="#F0B969" opacity="0.62">
          <rect x="136" y="782" width="5" height="4" rx="0.8" />
          <rect x="150" y="782" width="5" height="4" rx="0.8" />
          <rect x="640" y="777" width="5" height="4" rx="0.8" />
          <rect x="656" y="777" width="5" height="4" rx="0.8" />
          <rect x="1248" y="774" width="5" height="4" rx="0.8" />
          <rect x="1264" y="781" width="5" height="4" rx="0.8" />
        </g>
      </svg>
    </div>
  );
}

function ProjectWindowBody({ project }: { project: ProjectItem }) {
  const [shotIdx, setShotIdx] = useState(0);
  const shots = project.screenshots;
  const activeShot = shots[shotIdx] ?? shots[0] ?? null;

  useEffect(() => {
    setShotIdx(0);
  }, [project.id]);

  return (
    <div className="space-y-6">
      {/* 1. Screenshots at the top (only when real screenshots exist; zero mockups) */}
      {activeShot && (
        <div className="space-y-2.5">
          <figure className="rounded-lg overflow-hidden border border-white/15 bg-[#090D16]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeShot.src}
              alt={activeShot.alt}
              loading="lazy"
              decoding="async"
              className="w-full aspect-[16/10] object-cover object-top block"
            />
            <figcaption className="px-3.5 py-2.5 text-xs text-[#C9C1B2] bg-[#0D1320] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span>{activeShot.caption}</span>
              {shots.length > 1 && (
                <span className="font-mono text-[11px] text-[#E2A856] shrink-0">
                  {shotIdx + 1} / {shots.length}
                </span>
              )}
            </figcaption>
          </figure>

          {shots.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {shots.map((s, idx) => {
                  const selected = idx === shotIdx;
                  return (
                    <button
                      key={s.src}
                      type="button"
                      onClick={() => setShotIdx(idx)}
                      aria-label={`View ${project.title} screenshot ${idx + 1} of ${shots.length}`}
                      aria-pressed={selected}
                      className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border ${
                        selected
                          ? "bg-[#E2A856] text-[#0E131F] border-[#E2A856] font-semibold"
                          : "bg-[#172033] hover:bg-[#1E2A42] text-[#D7CFC0] border-white/15"
                      }`}
                    >
                      Shot {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setShotIdx((i) => (i - 1 + shots.length) % shots.length)
                  }
                  className="px-2.5 py-1 rounded text-xs bg-[#172033] hover:bg-[#1E2A42] text-[#EDE6D8] border border-white/15 transition-colors"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setShotIdx((i) => (i + 1) % shots.length)}
                  className="px-2.5 py-1 rounded text-xs bg-[#172033] hover:bg-[#1E2A42] text-[#EDE6D8] border border-white/15 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Write-up at ~65 characters per line */}
      <div className="max-w-[65ch] space-y-4 text-[14.5px] sm:text-[15px] leading-[1.68] text-[#EDE6D8] break-words [overflow-wrap:anywhere]">
        <p className="text-[15.5px] sm:text-base font-medium text-[#FAF5EA] leading-[1.6]">
          {project.oneLiner}
        </p>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E2A856] mb-1">
            Why I built it
          </h3>
          <div className="space-y-2.5 text-[#DED7C8]">
            {project.whyBuilt.split("\n\n").map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E2A856] mb-1">
            How it works
          </h3>
          <div className="space-y-2.5 text-[#DED7C8]">
            {project.howItWorks.split("\n\n").map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E2A856] mb-1">
            Something that went wrong
          </h3>
          <div className="space-y-2.5 text-[#DED7C8]">
            {project.wentWrong.split("\n\n").map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E2A856] mb-1">
            What I&apos;d do next
          </h3>
          <div className="space-y-2.5 text-[#DED7C8]">
            {project.whatNext.split("\n\n").map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Stack chips and working links at the bottom */}
      <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {project.stack.map((chip) => (
            <span
              key={chip}
              className="px-2.5 py-1 rounded bg-[#0C111C] border border-white/15 font-mono text-xs text-[#D6CEBF]"
            >
              {chip}
            </span>
          ))}
        </div>

        {project.links.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {project.links.map((lnk) => (
              <a
                key={lnk.href}
                href={lnk.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#E2A856] hover:bg-[#F0BC6E] text-[#0E131F] text-xs font-semibold transition-colors"
              >
                <span>{lnk.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AboutWindowBody() {
  return (
    <div className="max-w-[62ch] space-y-4 text-[15px] leading-[1.7] text-[#EDE6D8]">
      {PORTFOLIO.about.paragraphs.map((p, idx) => (
        <p key={idx}>{p}</p>
      ))}
    </div>
  );
}

function ResumeWindowBody({
  onOpenPrintableResume,
}: {
  onOpenPrintableResume?: () => void;
}) {
  const hasResumePdf = isFilledValue(PORTFOLIO.meta.resumePdfPath);

  return (
    <div className="max-w-[65ch] space-y-5 text-[14.5px] leading-[1.65] text-[#EDE6D8]">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15">
        <div>
          <p className="font-serif text-2xl text-[#FAF5EA] leading-tight">
            {PORTFOLIO.meta.name}
          </p>
          <p className="text-xs text-[#E2A856] mt-0.5">
            {PORTFOLIO.meta.roleLine}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasResumePdf && (
            <a
              href={PORTFOLIO.meta.resumePdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#E2A856] hover:bg-[#F0BC6E] text-[#0E131F] text-xs font-semibold transition-colors"
            >
              <span>Open PDF résumé</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          {onOpenPrintableResume && (
            <button
              type="button"
              onClick={onOpenPrintableResume}
              className="px-3 py-1.5 rounded-md bg-[#172033] hover:bg-[#1E2A42] border border-white/15 text-xs text-[#EDE6D8] transition-colors"
            >
              Printable 1-page view
            </button>
          )}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-[#FAF5EA]">
            {PORTFOLIO.work.role.title}
          </h3>
          <span className="font-mono text-xs text-[#BFB6A6]">
            {PORTFOLIO.work.role.period}
          </span>
        </div>
        <p className="text-xs font-medium text-[#E2A856] mt-0.5 mb-2">
          {PORTFOLIO.work.role.employer}
        </p>
        <ul className="space-y-2 text-sm text-[#DED7C8] list-disc pl-5">
          {PORTFOLIO.work.role.highlights.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E2A856] mb-1.5">
            Education
          </h3>
          <p className="text-sm font-medium text-[#FAF5EA]">
            {PORTFOLIO.work.education.school}
          </p>
          <p className="text-xs text-[#CFC7B8] mt-0.5">
            {PORTFOLIO.work.education.degree}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E2A856] mb-1.5">
            Certifications
          </h3>
          <ul className="space-y-1.5 text-xs text-[#DED7C8]">
            {PORTFOLIO.work.certifications.map((c) => (
              <li key={c.name}>{c.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ContactWindowBody() {
  const hasEmail = isFilledValue(PORTFOLIO.contacts.email);
  const hasLinkedin = isFilledValue(PORTFOLIO.contacts.linkedinUrl);
  const hasResumePdf = isFilledValue(PORTFOLIO.meta.resumePdfPath);

  return (
    <div className="max-w-[58ch] space-y-4 text-[14.5px] leading-[1.65] text-[#EDE6D8]">
      <p className="text-[#DED7C8]">
        The fastest ways to reach me or look through my code and builds:
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {hasEmail && (
          <a
            href={`mailto:${PORTFOLIO.contacts.email}`}
            className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#172033] hover:bg-[#1E2A42] border border-white/15 flex flex-wrap items-center justify-between gap-2 text-sm text-[#FAF5EA] transition-colors"
          >
            <span>Email</span>
            <span className="font-mono text-xs text-[#E2A856]">
              {PORTFOLIO.contacts.email}
            </span>
          </a>
        )}

        {hasLinkedin && (
          <a
            href={PORTFOLIO.contacts.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#172033] hover:bg-[#1E2A42] border border-white/15 flex flex-wrap items-center justify-between gap-2 text-sm text-[#FAF5EA] transition-colors"
          >
            <span>LinkedIn</span>
            <span className="font-mono text-xs text-[#E2A856]">
              {PORTFOLIO.contacts.linkedinLabel} ↗
            </span>
          </a>
        )}

        <a
          href={PORTFOLIO.contacts.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2.5 rounded-lg bg-[#172033] hover:bg-[#1E2A42] border border-white/15 flex items-center justify-between gap-2 text-sm text-[#FAF5EA] transition-colors"
        >
          <span>GitHub</span>
          <span className="font-mono text-xs text-[#E2A856]">
            {PORTFOLIO.contacts.githubHandle} ↗
          </span>
        </a>

        {hasResumePdf && (
          <a
            href={PORTFOLIO.meta.resumePdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2.5 rounded-lg bg-[#172033] hover:bg-[#1E2A42] border border-white/15 flex items-center justify-between gap-2 text-sm text-[#FAF5EA] transition-colors"
          >
            <span>Résumé (PDF)</span>
            <span className="font-mono text-xs text-[#E2A856]">Open ↗</span>
          </a>
        )}

        <a
          href={PORTFOLIO.contacts.tiktokUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2.5 rounded-lg bg-[#172033] hover:bg-[#1E2A42] border border-white/15 flex items-center justify-between gap-2 text-sm text-[#FAF5EA] transition-colors"
        >
          <span>TikTok</span>
          <span className="font-mono text-xs text-[#E2A856]">
            {PORTFOLIO.contacts.tiktokHandle} ↗
          </span>
        </a>

        <a
          href={PORTFOLIO.contacts.brandSiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2.5 rounded-lg bg-[#172033] hover:bg-[#1E2A42] border border-white/15 flex items-center justify-between gap-2 text-sm text-[#FAF5EA] transition-colors"
        >
          <span>Built After 5</span>
          <span className="font-mono text-xs text-[#E2A856]">
            {PORTFOLIO.contacts.brandSiteLabel} ↗
          </span>
        </a>
      </div>
    </div>
  );
}

function NotesWindowBody() {
  const entries = PORTFOLIO.notebook.entries;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = entries[selectedIdx] ?? entries[0];

  return (
    <div className="max-w-[62ch] space-y-4">
      <div className="flex flex-wrap gap-1.5 pb-3 border-b border-white/15">
        {entries.map((entry, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-pressed={active}
              className={`px-2.5 py-1 rounded text-xs transition-colors border ${
                active
                  ? "bg-[#E2A856] text-[#0E131F] border-[#E2A856] font-semibold"
                  : "bg-[#172033] hover:bg-[#1E2A42] text-[#D7CFC0] border-white/15"
              }`}
            >
              {entry.tag}
            </button>
          );
        })}
      </div>

      {current && (
        <div className="space-y-2 text-[15px] leading-[1.68]">
          <h3 className="font-serif text-2xl text-[#FAF5EA] leading-snug">
            {current.title}
          </h3>
          <p className="text-[#DED7C8]">{current.note}</p>
        </div>
      )}
    </div>
  );
}

function TrashWindowBody() {
  return (
    <div className="max-w-[64ch] space-y-4 text-[14.5px] leading-[1.68] text-[#EDE6D8]">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/15 font-mono text-xs text-[#C7BFAE]">
        <span>things-that-didnt-work.txt</span>
        <span>{PORTFOLIO.trashItems.length} entries</span>
      </div>

      <div className="space-y-4">
        {PORTFOLIO.trashItems.map((item) => (
          <div
            key={item.id}
            className="pb-3.5 border-b border-white/10 last:border-b-0 last:pb-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
              <span className="font-mono text-xs font-semibold text-[#FAF5EA]">
                {item.title}
              </span>
              <span className="font-mono text-[11px] text-[#E2A856]">
                {item.project}
              </span>
            </div>
            <p className="text-sm text-[#DED7C8] leading-[1.65]">
              {item.whatHappened}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MonitorDesktop({
  initialWindowId = null,
  navigationSignal,
  isEmbedded,
  isMobile,
  prefersReducedMotion,
  presence,
  onExitToRoom,
  onOpenPrintableResume,
}: MonitorDesktopProps) {
  const zCounterRef = useRef(10);
  const desktopAreaRef = useRef<HTMLDivElement | null>(null);

  const makeWindowPosition = useCallback((indexOffset: number) => {
    const step = (indexOffset % 5) * 22;
    return {
      x: 224 + step,
      y: 26 + step,
    };
  }, []);

  const [windows, setWindows] = useState<OpenWindowState[]>(() => {
    if (!initialWindowId) return [];
    return [
      {
        id: initialWindowId,
        z: 10,
        minimized: false,
        x: 224,
        y: 24,
      },
    ];
  });

  const openOrFocusWindow = useCallback(
    (appId: DesktopAppId) => {
      zCounterRef.current += 1;
      const nextZ = zCounterRef.current;

      setWindows((prev) => {
        if (isMobile) {
          // On mobile, windows open full screen one at a time
          return [{ id: appId, z: nextZ, minimized: false, x: 0, y: 0 }];
        }
        const existing = prev.find((w) => w.id === appId);
        if (existing) {
          return prev.map((w) =>
            w.id === appId ? { ...w, z: nextZ, minimized: false } : w
          );
        }
        const pos = makeWindowPosition(prev.length);
        return [
          ...prev,
          { id: appId, z: nextZ, minimized: false, ...pos },
        ];
      });
    },
    [isMobile, makeWindowPosition]
  );

  // React to parent navigation messages (e.g. clicking a project on the room's index card)
  useEffect(() => {
    if (!navigationSignal) return;
    if (navigationSignal.appId === null) {
      // Show clean desktop (minimize/clear only on mobile so icons show)
      if (isMobile) {
        setWindows([]);
      }
      return;
    }
    openOrFocusWindow(navigationSignal.appId);
  }, [isMobile, navigationSignal, openOrFocusWindow]);

  const focusWindow = useCallback((appId: DesktopAppId) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === appId ? { ...w, z: nextZ } : w))
    );
  }, []);

  const minimizeWindow = useCallback((appId: DesktopAppId) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === appId ? { ...w, minimized: true } : w))
    );
  }, []);

  const closeWindow = useCallback((appId: DesktopAppId) => {
    setWindows((prev) => prev.filter((w) => w.id !== appId));
  }, []);

  const visibleWindows = useMemo(
    () => windows.filter((w) => !w.minimized).sort((a, b) => a.z - b.z),
    [windows]
  );

  const topVisibleWindowId =
    visibleWindows.length > 0
      ? visibleWindows[visibleWindows.length - 1].id
      : null;

  const topVisibleWindowIdRef = useRef<DesktopAppId | null>(topVisibleWindowId);
  topVisibleWindowIdRef.current = topVisibleWindowId;
  const isEmbeddedRef = useRef(isEmbedded);
  isEmbeddedRef.current = isEmbedded;
  const windowRefs = useRef<Partial<Record<DesktopAppId, HTMLElement | null>>>(
    {}
  );
  const handledEscEventsRef = useRef<WeakSet<Event>>(new WeakSet());
  const escDownConsumedRef = useRef(false);

  const consumeEscapeAction = useCallback(
    (nativeEv?: Event) => {
      if (nativeEv) {
        if (handledEscEventsRef.current.has(nativeEv)) return;
        handledEscEventsRef.current.add(nativeEv);
      }
      const activeId = topVisibleWindowIdRef.current;
      if (activeId) {
        closeWindow(activeId);
      } else if (isEmbeddedRef.current) {
        onExitToRoom();
      }
    },
    [closeWindow, onExitToRoom]
  );

  // Auto-focus newly opened or raised top window so keyboard users & Esc land inside it
  useEffect(() => {
    if (!topVisibleWindowId) return;
    const el = windowRefs.current[topVisibleWindowId];
    if (el && !el.contains(document.activeElement)) {
      try {
        el.focus({ preventScroll: true });
      } catch {}
    }
  }, [topVisibleWindowId]);

  // Esc closes the top active window; handles both keydown and embedder-swallowed keyup fallback without double-closing
  useEffect(() => {
    const isEsc = (e: KeyboardEvent) =>
      e.key === "Escape" || e.key === "Esc" || e.code === "Escape";

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isEsc(e) || e.repeat) return;
      escDownConsumedRef.current = true;
      e.preventDefault();
      e.stopPropagation();
      consumeEscapeAction(e);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (!isEsc(e)) return;
      if (escDownConsumedRef.current) {
        escDownConsumedRef.current = false;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      consumeEscapeAction(e);
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
    };
  }, [consumeEscapeAction]);

  // Pointer-capture dragging for desktop window title bars
  const dragRef = useRef<{
    appId: DesktopAppId;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const handleTitlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    win: OpenWindowState
  ) => {
    if (isMobile) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    focusWindow(win.id);
    dragRef.current = {
      appId: win.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: win.x,
      origY: win.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTitlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const bounds = desktopAreaRef.current?.getBoundingClientRect();
    const maxW = bounds ? bounds.width : window.innerWidth;
    const maxH = bounds ? bounds.height : window.innerHeight - 44;

    // Account for CSS transform scale when embedded inside the 3D monitor iframe
    const scaleX =
      bounds && desktopAreaRef.current
        ? bounds.width / Math.max(1, desktopAreaRef.current.offsetWidth)
        : 1;
    const scaleY =
      bounds && desktopAreaRef.current
        ? bounds.height / Math.max(1, desktopAreaRef.current.offsetHeight)
        : 1;

    const dx = (e.clientX - d.startClientX) / (scaleX || 1);
    const dy = (e.clientY - d.startClientY) / (scaleY || 1);

    const localMaxW = desktopAreaRef.current?.offsetWidth || maxW;
    const localMaxH = desktopAreaRef.current?.offsetHeight || maxH;

    const nextX = Math.max(12, Math.min(localMaxW - 220, Math.round(d.origX + dx)));
    const nextY = Math.max(8, Math.min(localMaxH - 56, Math.round(d.origY + dy)));

    setWindows((prev) =>
      prev.map((w) =>
        w.id === d.appId ? { ...w, x: nextX, y: nextY } : w
      )
    );
  };

  const handleTitlePointerUp = () => {
    dragRef.current = null;
  };

  const col1Icons = DESKTOP_ICONS.filter((i) => i.column === 1);
  const col2Icons = DESKTOP_ICONS.filter((i) => i.column === 2);

  const renderWindowContent = (appId: DesktopAppId) => {
    const proj = PORTFOLIO.projects.find((p) => p.id === appId);
    if (proj) {
      return <ProjectWindowBody project={proj} />;
    }
    switch (appId) {
      case "about":
        return <AboutWindowBody />;
      case "resume-win":
        return (
          <ResumeWindowBody onOpenPrintableResume={onOpenPrintableResume} />
        );
      case "contact":
        return <ContactWindowBody />;
      case "notes":
        return <NotesWindowBody />;
      case "trash":
        return <TrashWindowBody />;
      default:
        return null;
    }
  };

  const getWindowMeta = (appId: DesktopAppId) => {
    const iconDef = DESKTOP_ICONS.find((i) => i.id === appId);
    const proj = PORTFOLIO.projects.find((p) => p.id === appId);
    return {
      title: iconDef?.windowTitle ?? appId,
      status: proj?.status ?? null,
      isProject: Boolean(proj),
    };
  };

  const statusDotClass =
    presence?.status === "building after 5"
      ? "bg-[#E2A856]"
      : presence?.status === "at work"
      ? "bg-[#68B684]"
      : presence?.status === "out living"
      ? "bg-[#5AB0E2]"
      : "bg-[#9C9588]";

  return (
    <div
      aria-label="Adrian's studio computer desktop"
      className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#0C1124] text-[#F4EDE0] select-text"
    >
      {/* Main Desktop Area above the single bottom Taskbar */}
      <div
        ref={desktopAreaRef}
        className="relative flex-1 min-h-0 w-full overflow-hidden"
      >
        <DuskWindowWallpaper />

        {/* DESKTOP ICONS: Left 2-column rail on >=768px; 3-column home-screen grid on mobile */}
        {isMobile ? (
          <div className="relative z-10 h-full overflow-y-auto px-4 pt-6 pb-8">
            <div className="max-w-sm mx-auto">
              <div className="mb-4 px-1 flex items-baseline justify-between">
                <span className="font-serif text-2xl text-[#FAF5EA]">
                  Adrian Williams
                </span>
                <span className="font-mono text-[11px] text-[#E8C496]">
                  {presence?.status ?? "building after 5"}
                </span>
              </div>

              <div
                role="list"
                aria-label="Home screen apps and projects"
                className="grid grid-cols-3 gap-2.5"
              >
                {DESKTOP_ICONS.map((icon) => (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => openOrFocusWindow(icon.id)}
                    className="min-h-[88px] p-2.5 rounded-xl bg-[#101629]/85 hover:bg-[#172038]/95 border border-white/15 flex flex-col items-center justify-center gap-1.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E2A856]"
                  >
                    <DesktopObjectIcon id={icon.id} size={40} />
                    <span className="text-xs font-medium text-[#FAF5EA] leading-tight">
                      {icon.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <nav
            aria-label="Desktop icons"
            className="relative z-10 h-full p-3.5 flex items-start gap-2 w-fit pointer-events-none"
          >
            {/* Column 1: 6 active projects in exact top-to-bottom order (BA5 last) */}
            <div className={`flex flex-col ${isEmbedded ? "gap-1" : "gap-1.5"} pointer-events-auto`}>
              {col1Icons.map((icon) => {
                const isOpen = windows.some((w) => w.id === icon.id);
                return (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => openOrFocusWindow(icon.id)}
                    className={`w-[86px] ${
                      isEmbedded ? "min-h-[60px] py-1" : "min-h-[74px] py-2"
                    } px-1.5 rounded-lg flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E2A856] ${
                      isOpen
                        ? "bg-[#F4EDE0]/15 ring-1 ring-[#E2A856]/60"
                        : "hover:bg-[#F4EDE0]/10"
                    }`}
                  >
                    <DesktopObjectIcon id={icon.id} size={isEmbedded ? 30 : 36} />
                    <span className="text-[11.5px] font-medium text-[#FAF5EA] leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                      {icon.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Column 2: About, Résumé, Contact, Notes, Trash */}
            <div className={`flex flex-col ${isEmbedded ? "gap-1" : "gap-1.5"} pointer-events-auto`}>
              {col2Icons.map((icon) => {
                const isOpen = windows.some((w) => w.id === icon.id);
                return (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => openOrFocusWindow(icon.id)}
                    className={`w-[86px] ${
                      isEmbedded ? "min-h-[60px] py-1" : "min-h-[74px] py-2"
                    } px-1.5 rounded-lg flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E2A856] ${
                      isOpen
                        ? "bg-[#F4EDE0]/15 ring-1 ring-[#E2A856]/60"
                        : "hover:bg-[#F4EDE0]/10"
                    }`}
                  >
                    <DesktopObjectIcon id={icon.id} size={isEmbedded ? 30 : 36} />
                    <span className="text-[11.5px] font-medium text-[#FAF5EA] leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                      {icon.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* OPEN WINDOWS LAYER */}
        {visibleWindows.map((win) => {
          const meta = getWindowMeta(win.id);
          const isTop = win.id === topVisibleWindowId;

          if (isMobile) {
            return (
              <section
                key={win.id}
                ref={(el) => {
                  windowRefs.current[win.id] = el;
                }}
                tabIndex={-1}
                role="dialog"
                aria-label={meta.title}
                style={{ zIndex: 30 + win.z }}
                className="fixed inset-x-0 top-0 bottom-[44px] flex flex-col bg-[#111726] text-[#EDE6D8] outline-none"
              >
                <div className="h-12 px-3.5 bg-[#0C111D] border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <DesktopObjectIcon id={win.id} size={22} />
                    <h2 className="font-semibold text-sm text-[#FAF5EA] truncate">
                      {meta.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => closeWindow(win.id)}
                    aria-label={`Close ${meta.title}`}
                    className="min-h-[34px] px-3 py-1 rounded-md bg-[#1B2438] hover:bg-[#24304A] border border-white/15 text-xs font-medium text-[#FAF5EA]"
                  >
                    Close
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 pb-8">
                  {meta.status && (
                    <div className="mb-3">
                      <span className="inline-block px-2.5 py-0.5 rounded bg-[#E2A856]/15 border border-[#E2A856]/45 font-mono text-[11px] text-[#E2A856]">
                        {meta.status}
                      </span>
                    </div>
                  )}
                  {renderWindowContent(win.id)}
                </div>
              </section>
            );
          }

          const targetWidth = meta.isProject
            ? "min(880px, calc(100% - 210px))"
            : win.id === "resume-win"
            ? "min(760px, calc(100% - 210px))"
            : "min(640px, calc(100% - 210px))";

          return (
            <section
              key={win.id}
              ref={(el) => {
                windowRefs.current[win.id] = el;
              }}
              tabIndex={-1}
              role="dialog"
              aria-label={meta.title}
              onPointerDown={() => {
                if (!isTop) focusWindow(win.id);
              }}
              style={{
                zIndex: 20 + win.z,
                left: `${win.x}px`,
                top: `${win.y}px`,
                width: targetWidth,
                maxWidth: "calc(100% - 28px)",
                maxHeight: "calc(100% - 36px)",
                transition: prefersReducedMotion
                  ? "none"
                  : "box-shadow 140ms ease, border-color 140ms ease",
              }}
              className={`absolute flex flex-col rounded-xl bg-[#111726] border shadow-[0_22px_54px_rgba(4,7,14,0.78)] overflow-hidden outline-none ${
                isTop ? "border-[#E2A856]/55" : "border-white/15"
              }`}
            >
              {/* Draggable Window Title Bar */}
              <div
                onPointerDown={(e) => handleTitlePointerDown(e, win)}
                onPointerMove={handleTitlePointerMove}
                onPointerUp={handleTitlePointerUp}
                onPointerCancel={handleTitlePointerUp}
                className={`h-10 px-3.5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0 cursor-grab active:cursor-grabbing select-none touch-none ${
                  isTop ? "bg-[#0C111D]" : "bg-[#0E1422]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <DesktopObjectIcon id={win.id} size={20} />
                  <h2 className="text-[13.5px] font-semibold text-[#FAF5EA] truncate">
                    {meta.title}
                  </h2>
                  {meta.status && (
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#E2A856]/15 border border-[#E2A856]/40 font-mono text-[10.5px] text-[#E2A856] truncate">
                      {meta.status}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => minimizeWindow(win.id)}
                    aria-label={`Minimize ${meta.title} window`}
                    title="Minimize"
                    className="w-7 h-7 rounded-md bg-[#1A2336] hover:bg-[#24314A] border border-white/15 text-xs font-mono text-[#D8D0C1] flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E2A856]"
                  >
                    _
                  </button>
                  <button
                    type="button"
                    onClick={() => closeWindow(win.id)}
                    aria-label={`Close ${meta.title} window`}
                    title="Close (Esc)"
                    className="w-7 h-7 rounded-md bg-[#1A2336] hover:bg-[#8E3B33] border border-white/15 text-sm font-mono text-[#FAF5EA] flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E2A856]"
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Scrollable Window Body sized cleanly to content */}
              <div className="overflow-y-auto overflow-x-hidden p-5 sm:p-6 bg-[#111726]">
                {renderWindowContent(win.id)}
              </div>
            </section>
          );
        })}
      </div>

      {/* SINGLE BOTTOM TASKBAR (Replaces both the old tab row and bottom dock) */}
      <footer
        aria-label="Desktop taskbar"
        className="relative z-50 h-[44px] px-3 bg-[#090D18] border-t border-white/15 flex items-center justify-between gap-2 shrink-0 select-none"
      >
        <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={onExitToRoom}
            className="min-h-[30px] px-2.5 py-1 rounded-md bg-[#161F33] hover:bg-[#1F2B45] border border-white/15 text-xs font-medium text-[#FAF5EA] shrink-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E2A856]"
          >
            {isEmbedded ? "← Room" : "3D Room"}
          </button>

          {windows.length > 0 && (
            <span
              aria-hidden="true"
              className="h-4 w-px bg-white/15 mx-0.5 shrink-0"
            />
          )}

          {/* Open & Minimized Windows on Taskbar */}
          {windows.map((w) => {
            const meta = getWindowMeta(w.id);
            const isActive = !w.minimized && w.id === topVisibleWindowId;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  if (isActive && !isMobile) {
                    minimizeWindow(w.id);
                  } else {
                    openOrFocusWindow(w.id);
                  }
                }}
                aria-pressed={isActive}
                className={`min-h-[30px] max-w-[168px] px-2.5 py-1 rounded-md border text-xs flex items-center gap-1.5 shrink-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E2A856] ${
                  isActive
                    ? "bg-[#E2A856]/20 border-[#E2A856]/65 text-[#FAF5EA] font-medium"
                    : w.minimized
                    ? "bg-[#111726]/70 border-white/10 text-[#B8B0A0] hover:text-[#FAF5EA]"
                    : "bg-[#151D30] border-white/15 text-[#DED7C8] hover:bg-[#1C263E]"
                }`}
              >
                <DesktopObjectIcon id={w.id} size={16} />
                <span className="truncate">{meta.title}</span>
              </button>
            );
          })}
        </div>

        {/* Right Side: Reworded Status ("at work" / "building after 5") + Live Clock */}
        <div
          aria-label={
            presence
              ? `Local time ${presence.timeString}, status: ${presence.status}`
              : "Desktop clock and status"
          }
          className="flex items-center gap-2 pl-2.5 py-1 rounded-md bg-[#12192B] border border-white/10 pr-2.5 text-xs shrink-0"
        >
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass}`}
          />
          <span className="text-[#DED7C8] hidden sm:inline">
            {presence?.status ?? "building after 5"}
          </span>
          <span
            aria-hidden="true"
            className="text-white/25 hidden sm:inline"
          >
            ·
          </span>
          <span className="font-mono text-[#FAF5EA] whitespace-nowrap">
            {presence?.timeString ?? "After 5"}
          </span>
        </div>
      </footer>
    </div>
  );
}
