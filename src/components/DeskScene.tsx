"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PORTFOLIO, DeskObjectId, DeskObjectItem } from "@/content/portfolio";

interface DeskSceneProps {
  onSelectObject: (targetSection: string, spotlightProjectId?: string) => void;
}

/** Percentage hitbox positions matching the 1200x660 SVG illustration coordinates */
const OBJECT_HITBOXES: Record<
  DeskObjectId,
  { left: string; top: string; width: string; height: string; labelAlign?: "left" | "center" | "right" }
> = {
  hoodie: { left: "4.5%", top: "57%", width: "15%", height: "37%", labelAlign: "left" },
  server: { left: "21%", top: "50%", width: "11%", height: "22%", labelAlign: "center" },
  laptop: { left: "34.5%", top: "49%", width: "18.5%", height: "24.5%", labelAlign: "center" },
  pi: { left: "54%", top: "61.5%", width: "8.2%", height: "14%", labelAlign: "center" },
  phone: { left: "62.8%", top: "58.5%", width: "6.5%", height: "16%", labelAlign: "center" },
  notebook: { left: "69.5%", top: "68.5%", width: "12.5%", height: "16%", labelAlign: "center" },
  globe: { left: "76%", top: "43%", width: "9.8%", height: "23.5%", labelAlign: "center" },
  mug: { left: "84.5%", top: "63.5%", width: "11%", height: "19%", labelAlign: "right" },
};

function MobileObjectThumbnail({ id }: { id: DeskObjectId }) {
  switch (id) {
    case "laptop":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <rect x="10" y="7" width="36" height="23" rx="3" fill="#182236" stroke="#F6EFE2" strokeWidth="1.8" />
          <rect x="14" y="11" width="16" height="4" rx="1" fill="#F5B857" />
          <rect x="14" y="18" width="24" height="3" rx="1" fill="#7FB088" />
          <path d="M5 31H51L47 36H9L5 31Z" fill="#2A3550" stroke="#F6EFE2" strokeWidth="1.5" />
        </svg>
      );
    case "pi":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <rect x="9" y="8" width="38" height="28" rx="5" fill="#1E352B" stroke="#7FB088" strokeWidth="1.8" />
          <rect x="15" y="14" width="26" height="16" rx="3" fill="#0E131F" stroke="#F5B857" strokeWidth="1.4" />
          <circle cx="23" cy="21" r="1.8" fill="#FFD485" />
          <circle cx="33" cy="21" r="1.8" fill="#FFD485" />
          <path d="M25 25.5C27 27.5 29 27.5 31 25.5" stroke="#FFD485" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "server":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <rect x="14" y="5" width="28" height="34" rx="4" fill="#1B2438" stroke="#C8BEA8" strokeWidth="1.8" />
          <line x1="19" y1="13" x2="37" y2="13" stroke="#F6EFE2" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="19" y1="20" x2="37" y2="20" stroke="#F6EFE2" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="21" cy="31" r="2.2" fill="#7FB088" />
          <circle cx="28" cy="31" r="2.2" fill="#F5B857" />
        </svg>
      );
    case "phone":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <rect x="18" y="4" width="20" height="36" rx="4" fill="#162033" stroke="#F6EFE2" strokeWidth="1.8" />
          <rect x="21.5" y="11" width="13" height="8" rx="1.5" fill="#F5B857" />
          <line x1="22" y1="24" x2="34" y2="24" stroke="#7FB088" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="22" y1="29" x2="30" y2="29" stroke="#C8BEA8" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "hoodie":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <path
            d="M19 10L10 18L14 24L18 20V37H38V20L42 24L46 18L37 10C34 7 31 6 28 6C25 6 22 7 19 10Z"
            fill="#2A2227"
            stroke="#D96B43"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <text x="28" y="27" textAnchor="middle" fill="#F5B857" fontSize="7" fontFamily="Georgia, serif">
            BA5
          </text>
        </svg>
      );
    case "notebook":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <rect x="11" y="8" width="34" height="28" rx="2.5" fill="#F7F1E3" stroke="#C8BEA8" strokeWidth="1.6" />
          <line x1="28" y1="8" x2="28" y2="36" stroke="#D96B43" strokeWidth="1.3" />
          <line x1="15" y1="16" x2="24" y2="16" stroke="#4A4E5A" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="15" y1="22" x2="23" y2="22" stroke="#4A4E5A" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="32" y1="16" x2="41" y2="16" stroke="#4A4E5A" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M34 29L44 17" stroke="#D96B43" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <circle cx="28" cy="20" r="12" fill="#1A2942" stroke="#F5B857" strokeWidth="1.8" />
          <path d="M21 17C24 15 26 18 27 21C28 24 25 27 22 26" stroke="#7FB088" strokeWidth="2" strokeLinecap="round" />
          <path d="M31 14C34 15 36 18 34 22" stroke="#7FB088" strokeWidth="2" strokeLinecap="round" />
          <path d="M21 37H35M28 32V37" stroke="#C8BEA8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "mug":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-12 h-10 shrink-0">
          <rect x="9" y="16" width="17" height="17" rx="2" transform="rotate(-6 9 16)" fill="#F6DF96" />
          <rect x="27" y="16" width="16" height="19" rx="3" fill="#D96B43" stroke="#F6EFE2" strokeWidth="1.6" />
          <path d="M43 20H46C48 20 49 21.5 49 23.5C49 25.5 48 27 46 27H43" stroke="#F6EFE2" strokeWidth="1.6" />
          <path d="M32 12C32 9.5 34 9.5 34 7" stroke="#F5B857" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function DeskScene({ onSelectObject }: DeskSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<DeskObjectId | null>(null);
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [zoomTarget, setZoomTarget] = useState<DeskObjectId | null>(null);

  const activeObj: DeskObjectItem | undefined = PORTFOLIO.deskObjects.find(
    (o) => o.id === hoveredId
  );

  // Lamp bulb origin in SVG coordinates (1200 x 660) — positioned cleanly right of the chair/hoodie
  const lampOrigin = { x: 268, y: 170 };
  const restingTarget = { x: 565, y: 470, spread: 340 };
  const currentTarget = activeObj ? activeObj.beamTarget : restingTarget;

  const leftConeX = Math.max(20, currentTarget.x - currentTarget.spread);
  const rightConeX = Math.min(1180, currentTarget.x + currentTarget.spread);
  const coneBottomY = Math.min(615, currentTarget.y + 45);
  const beamPath = `M ${lampOrigin.x} ${lampOrigin.y} L ${leftConeX} ${coneBottomY} L ${rightConeX} ${coneBottomY} Z`;

  // Subtle lamp head angle calculation toward active object
  const dx = currentTarget.x - lampOrigin.x;
  const dy = currentTarget.y - lampOrigin.y;
  const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI - 55;
  const shadeAngle = Math.max(-22, Math.min(28, rawAngle * 0.35));

  const handleTriggerObject = (obj: DeskObjectItem) => {
    if (!prefersReducedMotion) {
      setZoomTarget(obj.id);
      setTimeout(() => {
        onSelectObject(obj.targetSection, obj.spotlightProjectId);
      }, 210);
      setTimeout(() => {
        setZoomTarget(null);
      }, 750);
    } else {
      onSelectObject(obj.targetSection, obj.spotlightProjectId);
    }
  };

  const zoomOriginObj = zoomTarget ? OBJECT_HITBOXES[zoomTarget] : null;

  return (
    <section
      id="desk"
      aria-label="Adrian's desk, after hours — interactive workspace"
      className="relative w-full pt-4 pb-10 sm:pt-6 sm:pb-14"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Quiet Intro Header above the Desk */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <p className="font-mono text-xs text-amber tracking-wide flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-sage" />
              <span>after hours · desk lamp on</span>
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-cream tracking-tight mt-1">
              Adrian&apos;s desk, <span className="italic text-amber">after hours.</span>
            </h1>
          </div>

          <p className="hidden md:block text-xs sm:text-sm text-creamMuted font-mono max-w-sm">
            hover or tab across the desk to aim the lamp — click any object to jump in.
          </p>
          <p className="md:hidden text-xs text-creamMuted font-mono">
            tap any object on the desk below to jump in.
          </p>
        </div>

        {/* =================================================================
            DESKTOP & TABLET PANORAMIC ILLUSTRATED NIGHT SCENE (md and up)
        ================================================================= */}
        <div className="hidden md:block">
          <div className="relative rounded-2xl border border-nightBorder bg-[#101625] shadow-2xl overflow-hidden">
            {/* Top subtle toolbar inside scene frame */}
            <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
              <span className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1 rounded-full bg-night/80 border border-nightBorder/80 font-mono text-[11px] text-creamMuted backdrop-blur-sm">
                <span className="text-amber">{PORTFOLIO.meta.terminalPrompt}</span>
                <span>explore --interactive</span>
                <span className="terminal-cursor" aria-hidden="true" />
              </span>

              <button
                type="button"
                onClick={() => setLampOn((prev) => !prev)}
                aria-pressed={lampOn}
                className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1 rounded-full bg-night/85 hover:bg-nightCard border border-nightBorder text-xs font-mono text-cream transition-colors"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    lampOn ? "bg-amber shadow-[0_0_8px_#F5B857]" : "bg-creamMuted/40"
                  }`}
                />
                <span>{lampOn ? "lamp: warm 2700K" : "lamp: dimmed"}</span>
              </button>
            </div>

            {/* Motion Camera Wrapper for smooth zoom-in transition on click */}
            <motion.div
              animate={
                zoomTarget && !prefersReducedMotion
                  ? { scale: 1.055 }
                  : { scale: 1 }
              }
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: zoomOriginObj
                  ? `${zoomOriginObj.left} ${zoomOriginObj.top}`
                  : "50% 55%",
              }}
              className="relative w-full aspect-[1200/660] select-none"
            >
              {/* FULL HAND-CRAFTED SVG NIGHT DESK SCENE */}
              <svg
                viewBox="0 0 1200 660"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Illustrated night room showing Adrian's walnut desk, warm architect lamp, laptop, Raspberry Pi with glowing face, home server, iPhone, hoodie on chair, spiral notebook, globe, and coffee mug with sticky note."
                className="w-full h-full block"
              >
                <defs>
                  {/* Warm conical lamp beam gradient */}
                  <linearGradient id="lampBeamGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFD485" stopOpacity="0.34" />
                    <stop offset="55%" stopColor="#F5B857" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#F5B857" stopOpacity="0.0" />
                  </linearGradient>

                  {/* Warm pool of light on the walnut desk */}
                  <radialGradient id="deskPoolGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFD485" stopOpacity="0.28" />
                    <stop offset="65%" stopColor="#F5B857" stopOpacity="0.09" />
                    <stop offset="100%" stopColor="#F5B857" stopOpacity="0" />
                  </radialGradient>

                  {/* Night window sky gradient */}
                  <linearGradient id="nightSkyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0B1120" />
                    <stop offset="100%" stopColor="#1A2744" />
                  </linearGradient>

                  {/* Laptop screen warm glow */}
                  <linearGradient id="laptopScreenGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1E2B45" />
                    <stop offset="100%" stopColor="#141C2E" />
                  </linearGradient>
                </defs>

                {/* 1. ROOM BACK WALL & WAINSCOTING */}
                <rect width="1200" height="660" fill="#101625" />
                <rect y="410" width="1200" height="250" fill="#0D121E" />
                <line x1="0" y1="410" x2="1200" y2="410" stroke="#1E2840" strokeWidth="2" />

                {/* 2. FRAMED WALL ART & STYLIZED AVATAR CAMEO SLOT (UPPER LEFT/CENTER WALL) */}
                {/* Framed print: "BUILT AFTER 5" minimal studio poster */}
                <g opacity="0.88">
                  <rect
                    x="335"
                    y="76"
                    width="130"
                    height="168"
                    rx="4"
                    fill="#161E31"
                    stroke="#3C322B"
                    strokeWidth="5"
                  />
                  <rect x="349" y="92" width="102" height="136" fill="#F4ECE0" />
                  <circle cx="400" cy="145" r="26" fill="#D96B43" />
                  <path d="M374 162H426" stroke="#171A21" strokeWidth="2.5" />
                  <text
                    x="400"
                    y="196"
                    textAnchor="middle"
                    fill="#171A21"
                    fontSize="10"
                    fontFamily="Georgia, serif"
                    letterSpacing="1.5"
                  >
                    AFTER 05:00
                  </text>
                  <text
                    x="400"
                    y="211"
                    textAnchor="middle"
                    fill="#4A4E5A"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    STUDIO EDITION
                  </text>
                </g>

                {/* Cork Memo Board with Stylized Avatar Polaroid Placeholder [HEADSHOT / photo for avatar] */}
                <g>
                  <rect
                    x="505"
                    y="96"
                    width="175"
                    height="148"
                    rx="5"
                    fill="#2A211C"
                    stroke="#3F3129"
                    strokeWidth="3"
                  />
                  {/* Polaroid pinned to corkboard */}
                  <g transform="rotate(-2 592 170)">
                    <rect
                      x="534"
                      y="110"
                      width="116"
                      height="120"
                      rx="3"
                      fill="#F7F1E3"
                    />
                    <rect x="543" y="119" width="98" height="80" rx="2" fill="#1B253B" />
                    {/* Original stylized character sketch of Adrian in hoodie at desk */}
                    <circle cx="592" cy="148" r="14" fill="#8C5A3C" />
                    {/* Hair silhouette */}
                    <path
                      d="M578 145C578 134 606 134 606 145C604 139 580 139 578 145Z"
                      fill="#17181C"
                    />
                    {/* Cozy hoodie shoulders */}
                    <path
                      d="M565 196C567 174 578 166 592 166C606 166 617 174 619 196"
                      fill="#D96B43"
                    />
                    {/* Brass push-pin */}
                    <circle cx="592" cy="113" r="3.5" fill="#F5B857" />
                    <text
                      x="592"
                      y="213"
                      textAnchor="middle"
                      fill="#171A21"
                      fontSize="7.5"
                      fontFamily="monospace"
                    >
                      [HEADSHOT / AVATAR]
                    </text>
                    <text
                      x="592"
                      y="223"
                      textAnchor="middle"
                      fill="#4A4E5A"
                      fontSize="6.5"
                      fontFamily="Georgia, serif"
                      fontStyle="italic"
                    >
                      stylized 3D cameo slot
                    </text>
                  </g>
                </g>

                {/* 3. NIGHT WINDOW WITH CITY LIGHTS & CRESCENT MOON (UPPER RIGHT) */}
                <g>
                  {/* Outer wooden window casing */}
                  <rect
                    x="742"
                    y="58"
                    width="366"
                    height="258"
                    rx="6"
                    fill="#1B2234"
                    stroke="#2E3A56"
                    strokeWidth="4"
                  />
                  {/* Night sky glass pane */}
                  <rect
                    x="756"
                    y="72"
                    width="338"
                    height="230"
                    rx="3"
                    fill="url(#nightSkyGrad)"
                  />

                  {/* Crescent Moon */}
                  <circle cx="1028" cy="122" r="21" fill="#FFD485" opacity="0.92" />
                  <circle cx="1019" cy="116" r="18" fill="#111A2E" />

                  {/* Twinkling Stars */}
                  <circle cx="792" cy="106" r="1.5" fill="#F6EFE2" opacity="0.8" />
                  <circle cx="848" cy="94" r="1.8" fill="#FFD485" opacity="0.9" />
                  <circle cx="905" cy="126" r="1.3" fill="#F6EFE2" opacity="0.7" />
                  <circle cx="956" cy="98" r="1.6" fill="#F6EFE2" opacity="0.85" />
                  <circle cx="820" cy="148" r="1.2" fill="#FFD485" opacity="0.65" />

                  {/* Distant City Skyline Silhouette */}
                  <path
                    d="M756 302V232H796V204H842V242H866V186H922V226H952V198H1004V236H1034V210H1094V302H756Z"
                    fill="#0D1322"
                  />
                  {/* Warm Lit Apartment Windows */}
                  {[
                    [806, 218],
                    [820, 218],
                    [806, 234],
                    [878, 202],
                    [896, 202],
                    [878, 220],
                    [896, 238],
                    [964, 212],
                    [980, 212],
                    [964, 230],
                    [1048, 226],
                    [1066, 226],
                    [1048, 244],
                  ].map(([wx, wy], idx) => (
                    <rect
                      key={idx}
                      x={wx}
                      y={wy}
                      width="8"
                      height="10"
                      rx="1"
                      fill={idx % 3 === 0 ? "#FFD485" : "#F5B857"}
                      opacity={idx % 2 === 0 ? "0.85" : "0.55"}
                    />
                  ))}

                  {/* Subtle diagonal rain streaks on window glass */}
                  <line x1="815" y1="110" x2="803" y2="145" stroke="#C8BEA8" strokeOpacity="0.14" strokeWidth="1.2" />
                  <line x1="940" y1="138" x2="928" y2="174" stroke="#C8BEA8" strokeOpacity="0.14" strokeWidth="1.2" />
                  <line x1="1045" y1="160" x2="1034" y2="192" stroke="#C8BEA8" strokeOpacity="0.14" strokeWidth="1.2" />

                  {/* Window mullions (cross bars) */}
                  <line x1="925" y1="72" x2="925" y2="302" stroke="#1B2234" strokeWidth="6" />
                  <line x1="756" y1="188" x2="1094" y2="188" stroke="#1B2234" strokeWidth="6" />
                  {/* Wooden window sill */}
                  <rect x="730" y="312" width="390" height="12" rx="3" fill="#2A201B" stroke="#3E2D24" strokeWidth="1.5" />

                  {/* Small potted plant on left edge of window sill */}
                  <path d="M768 286H796L792 312H772L768 286Z" fill="#B85D3B" />
                  <path
                    d="M782 286C772 270 756 268 754 256C768 256 778 268 782 286Z"
                    fill="#5B8767"
                  />
                  <path
                    d="M782 286C784 266 798 258 806 250C806 265 794 276 782 286Z"
                    fill="#7FB088"
                  />
                  <path
                    d="M782 286C778 266 782 248 786 242C791 254 788 271 782 286Z"
                    fill="#6B9B77"
                  />
                </g>

                {/* 4. WALNUT DESK SURFACE */}
                <g>
                  {/* Main desk tabletop */}
                  <polygon
                    points="45,455 1155,455 1190,585 10,585"
                    fill="#2C201A"
                    stroke="#463329"
                    strokeWidth="2"
                  />
                  {/* Front desk edge bevel */}
                  <rect x="10" y="585" width="1180" height="22" rx="3" fill="#3B2B22" />
                  {/* Under-desk shadow */}
                  <rect x="40" y="607" width="1120" height="53" fill="#0A0E17" />
                  {/* Center felt desk mat */}
                  <polygon
                    points="380,470 855,470 875,562 360,562"
                    fill="#182030"
                    stroke="#2B3650"
                    strokeWidth="1.5"
                  />
                </g>

                {/* 5. DYNAMIC LAMP POOL ON THE DESK (moves with hovered object!) */}
                {lampOn && (
                  <motion.ellipse
                    initial={false}
                    animate={{
                      cx: currentTarget.x,
                      cy: Math.min(555, currentTarget.y + 32),
                      rx: currentTarget.spread * 0.92,
                      ry: 58,
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 170, damping: 24 }
                    }
                    fill="url(#deskPoolGrad)"
                  />
                )}

                {/* =========================================================
                    THE 8 INTERACTIVE DESK OBJECTS
                ========================================================= */}

                {/* OBJECT 1: SMALL HOME-SERVER BOX (back-left on desk) */}
                <g
                  opacity={hoveredId && hoveredId !== "server" ? 0.78 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "server" && !prefersReducedMotion
                        ? { y: -5 }
                        : { y: 0 }
                    }
                  >
                    {/* Mini NAS / Home-server chassis */}
                    <rect
                      x="262"
                      y="348"
                      width="108"
                      height="122"
                      rx="8"
                      fill="#1B2334"
                      stroke={hoveredId === "server" ? "#FFD485" : "#C8BEA8"}
                      strokeWidth={hoveredId === "server" ? "2.8" : "1.8"}
                    />
                    {/* Front grill & drive bays */}
                    <rect x="276" y="364" width="80" height="16" rx="3" fill="#101521" />
                    <rect x="276" y="388" width="80" height="16" rx="3" fill="#101521" />
                    <rect x="276" y="412" width="80" height="16" rx="3" fill="#101521" />
                    {/* Status LEDs */}
                    <circle cx="284" cy="446" r="4" fill="#7FB088" />
                    <circle cx="298" cy="446" r="4" fill="#F5B857" />
                    <circle cx="312" cy="446" r="3" fill="#7FB088" opacity="0.7" />
                    <text
                      x="338"
                      y="450"
                      fill="#C8BEA8"
                      fontSize="8"
                      fontFamily="monospace"
                    >
                      NAS
                    </text>
                    {/* Ethernet cable snaking toward Raspberry Pi */}
                    <path
                      d="M370 452C395 455 400 468 422 468"
                      stroke="#7FB088"
                      strokeOpacity="0.6"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </motion.g>
                </g>

                {/* OBJECT 2: LAPTOP (center desk -> Projects) */}
                <g
                  opacity={hoveredId && hoveredId !== "laptop" ? 0.8 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "laptop" && !prefersReducedMotion
                        ? { y: -5 }
                        : { y: 0 }
                    }
                  >
                    {/* Open screen lid */}
                    <rect
                      x="426"
                      y="338"
                      width="192"
                      height="124"
                      rx="8"
                      fill="#121826"
                      stroke={hoveredId === "laptop" ? "#FFD485" : "#E5DEC9"}
                      strokeWidth={hoveredId === "laptop" ? "2.8" : "2"}
                    />
                    {/* Glowing display */}
                    <rect
                      x="436"
                      y="348"
                      width="172"
                      height="104"
                      rx="4"
                      fill="url(#laptopScreenGrad)"
                    />
                    {/* Abstract editorial build cards on screen (no internal tool screenshots) */}
                    <rect x="448" y="360" width="68" height="36" rx="4" fill="#263554" />
                    <rect x="454" y="367" width="38" height="5" rx="2" fill="#F5B857" />
                    <rect x="454" y="377" width="52" height="4" rx="2" fill="#F6EFE2" opacity="0.75" />
                    <rect x="524" y="360" width="72" height="36" rx="4" fill="#1F332D" />
                    <rect x="530" y="367" width="44" height="5" rx="2" fill="#7FB088" />
                    <rect x="448" y="404" width="148" height="36" rx="4" fill="#192236" />
                    <text
                      x="458"
                      y="425"
                      fill="#FFD485"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      $ build --after-5 _
                    </text>
                    {/* Laptop keyboard base */}
                    <polygon
                      points="424,463 620,463 638,494 406,494"
                      fill="#27324A"
                      stroke={hoveredId === "laptop" ? "#FFD485" : "#C8BEA8"}
                      strokeWidth="1.8"
                    />
                    {/* Trackpad */}
                    <polygon
                      points="500,480 544,480 548,490 496,490"
                      fill="#1C2538"
                    />
                  </motion.g>
                </g>

                {/* OBJECT 3: RASPBERRY PI WITH TINY GLOWING FACE (Tolu) */}
                <g
                  opacity={hoveredId && hoveredId !== "pi" ? 0.8 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "pi" && !prefersReducedMotion
                        ? { y: -6 }
                        : { y: 0 }
                    }
                  >
                    {/* Braided power/audio cord */}
                    <path
                      d="M624 468C638 468 644 462 654 462"
                      stroke="#F5B857"
                      strokeOpacity="0.65"
                      strokeWidth="2"
                    />
                    {/* Green PCB + acrylic shell */}
                    <rect
                      x="652"
                      y="426"
                      width="84"
                      height="62"
                      rx="9"
                      fill="#1E362B"
                      stroke={hoveredId === "pi" ? "#FFD485" : "#7FB088"}
                      strokeWidth={hoveredId === "pi" ? "2.8" : "2"}
                    />
                    {/* GPIO gold pins along top */}
                    {[664, 673, 682, 691, 700, 709, 718].map((px) => (
                      <rect key={px} x={px} y="431" width="4" height="6" rx="1" fill="#F5B857" />
                    ))}
                    {/* Tiny OLED Face Screen */}
                    <rect
                      x="665"
                      y="442"
                      width="58"
                      height="36"
                      rx="6"
                      fill="#0D121D"
                      stroke="#F5B857"
                      strokeWidth="1.8"
                    />
                    {hoveredId === "pi" ? (
                      <>
                        {/* Excited ^ ◡ ^ face + sound waves on hover */}
                        <path
                          d="M678 458C680 454 684 454 686 458"
                          stroke="#FFD485"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M702 458C704 454 708 454 710 458"
                          stroke="#FFD485"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M688 466C692 471 696 471 700 466"
                          stroke="#FFD485"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M742 444C748 452 748 460 742 468"
                          stroke="#FFD485"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <>
                        {/* Cozy resting glowing pixel face */}
                        <circle cx="682" cy="458" r="2.6" fill="#FFD485" />
                        <circle cx="706" cy="458" r="2.6" fill="#FFD485" />
                        <path
                          d="M689 466C692 469 696 469 699 466"
                          stroke="#FFD485"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </motion.g>
                </g>

                {/* OBJECT 4: PHONE ON DOCK (MajorHub iOS App) */}
                <g
                  opacity={hoveredId && hoveredId !== "phone" ? 0.8 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "phone" && !prefersReducedMotion
                        ? { y: -6 }
                        : { y: 0 }
                    }
                  >
                    {/* Small walnut phone stand */}
                    <polygon points="758,486 814,486 820,496 752,496" fill="#4A352A" />
                    {/* Phone body */}
                    <rect
                      x="763"
                      y="398"
                      width="46"
                      height="88"
                      rx="8"
                      fill="#121826"
                      stroke={hoveredId === "phone" ? "#FFD485" : "#F6EFE2"}
                      strokeWidth={hoveredId === "phone" ? "2.8" : "1.9"}
                    />
                    {/* Dynamic island */}
                    <line x1="780" y1="405" x2="792" y2="405" stroke="#C8BEA8" strokeWidth="2" strokeLinecap="round" />
                    {/* MajorHub UI blocks */}
                    <rect x="770" y="413" width="32" height="18" rx="3" fill="#F5B857" />
                    <rect x="770" y="436" width="32" height="14" rx="3" fill="#23324F" />
                    <rect x="770" y="454" width="32" height="14" rx="3" fill="#1F352C" />
                    <line x1="775" y1="476" x2="797" y2="476" stroke="#7FB088" strokeWidth="2" strokeLinecap="round" />
                  </motion.g>
                </g>

                {/* OBJECT 5: GLOBE (Person of the world -> upper right of desk) */}
                <g
                  opacity={hoveredId && hoveredId !== "globe" ? 0.8 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "globe" && !prefersReducedMotion
                        ? { y: -5 }
                        : { y: 0 }
                    }
                  >
                    {/* Turned wood base & brass stand */}
                    <ellipse cx="965" cy="442" rx="32" ry="8" fill="#4A352A" stroke="#C8BEA8" strokeWidth="1.4" />
                    <line x1="965" y1="418" x2="965" y2="440" stroke="#F5B857" strokeWidth="4" />
                    {/* Brass meridian arc */}
                    <path
                      d="M965 304C998 304 1022 330 1022 362C1022 394 998 420 965 420"
                      stroke="#F5B857"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    {/* Ocean sphere */}
                    <circle
                      cx="962"
                      cy="362"
                      r="46"
                      fill="#182A46"
                      stroke={hoveredId === "globe" ? "#FFD485" : "#C8BEA8"}
                      strokeWidth={hoveredId === "globe" ? "2.8" : "1.8"}
                    />
                    {/* Hand-drawn continents */}
                    <path
                      d="M934 345C942 338 952 344 954 354C956 364 946 376 936 374C929 372 928 352 934 345Z"
                      fill="#6D9F78"
                    />
                    <path
                      d="M968 334C980 332 994 342 992 358C990 374 978 388 970 385C964 382 962 346 968 334Z"
                      fill="#6D9F78"
                    />
                    {/* Amber travel dots across continents */}
                    <circle cx="942" cy="364" r="3" fill="#FFD485" />
                    <circle cx="974" cy="346" r="3" fill="#FFD485" />
                    <circle cx="976" cy="368" r="3" fill="#FFD485" />
                    <circle cx="988" cy="358" r="3" fill="#FFD485" />
                    <path
                      d="M942 364Q960 338 974 346T988 358"
                      stroke="#FFD485"
                      strokeWidth="1.4"
                      strokeDasharray="3 2"
                    />
                  </motion.g>
                </g>

                {/* OBJECT 6: SPIRAL NOTEBOOK (Writing / Journey -> foreground right-center) */}
                <g
                  opacity={hoveredId && hoveredId !== "notebook" ? 0.8 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "notebook" && !prefersReducedMotion
                        ? { y: -5 }
                        : { y: 0 }
                    }
                  >
                    <g transform="rotate(-4 898 515)">
                      {/* Open double-page notebook */}
                      <rect
                        x="836"
                        y="480"
                        width="126"
                        height="70"
                        rx="4"
                        fill="#F7F1E3"
                        stroke={hoveredId === "notebook" ? "#F5B857" : "#3E2D24"}
                        strokeWidth={hoveredId === "notebook" ? "3" : "2"}
                      />
                      {/* Center spiral binding */}
                      <line x1="899" y1="480" x2="899" y2="550" stroke="#4A4E5A" strokeWidth="2" />
                      {[488, 498, 508, 518, 528, 538].map((ry) => (
                        <circle key={ry} cx="899" cy={ry} r="2.2" fill="#171A21" />
                      ))}
                      {/* Ruled hand-drawn ink lines */}
                      <line x1="848" y1="496" x2="886" y2="496" stroke="#4A4E5A" strokeWidth="1.6" strokeLinecap="round" />
                      <line x1="848" y1="507" x2="882" y2="507" stroke="#4A4E5A" strokeWidth="1.6" strokeLinecap="round" />
                      <line x1="848" y1="518" x2="876" y2="518" stroke="#D96B43" strokeWidth="1.6" strokeLinecap="round" />
                      <line x1="910" y1="496" x2="948" y2="496" stroke="#4A4E5A" strokeWidth="1.6" strokeLinecap="round" />
                      <line x1="910" y1="507" x2="944" y2="507" stroke="#4A4E5A" strokeWidth="1.6" strokeLinecap="round" />
                      {/* Fountain pen resting diagonally */}
                      <path
                        d="M918 538L958 492"
                        stroke="#D96B43"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                      <path d="M914 542L919 537" stroke="#F5B857" strokeWidth="3" strokeLinecap="round" />
                    </g>
                  </motion.g>
                </g>

                {/* OBJECT 7: STICKY NOTE & STEAMING COFFEE MUG (Contact -> far right) */}
                <g
                  opacity={hoveredId && hoveredId !== "mug" ? 0.8 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "mug" && !prefersReducedMotion
                        ? { y: -5 }
                        : { y: 0 }
                    }
                  >
                    {/* Yellow-butter sticky note */}
                    <g transform="rotate(6 1042 518)">
                      <rect
                        x="1018"
                        y="496"
                        width="52"
                        height="46"
                        rx="2"
                        fill="#F6DF96"
                        stroke={hoveredId === "mug" ? "#FFD485" : "#C9A84E"}
                        strokeWidth="1.6"
                      />
                      <text
                        x="1044"
                        y="517"
                        textAnchor="middle"
                        fill="#171A21"
                        fontSize="9.5"
                        fontFamily="Georgia, serif"
                        fontStyle="italic"
                      >
                        say hi
                      </text>
                      <line x1="1028" y1="527" x2="1058" y2="527" stroke="#D96B43" strokeWidth="1.5" strokeLinecap="round" />
                    </g>

                    {/* Ceramic Mug */}
                    <rect
                      x="1078"
                      y="462"
                      width="44"
                      height="52"
                      rx="7"
                      fill="#D96B43"
                      stroke={hoveredId === "mug" ? "#FFD485" : "#F6EFE2"}
                      strokeWidth={hoveredId === "mug" ? "2.8" : "2"}
                    />
                    <ellipse cx="1100" cy="464" rx="20" ry="5" fill="#3B231A" stroke="#F6EFE2" strokeWidth="1.5" />
                    {/* Mug handle */}
                    <path
                      d="M1122 474H1130C1136 474 1139 479 1139 486C1139 493 1136 498 1130 498H1122"
                      stroke="#F6EFE2"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {/* Rising warm steam wisps */}
                    <path
                      d="M1093 450C1090 440 1097 436 1094 426"
                      stroke="#F6EFE2"
                      strokeOpacity="0.55"
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="steam-wisp"
                    />
                    <path
                      d="M1107 452C1104 442 1111 438 1108 428"
                      stroke="#F5B857"
                      strokeOpacity="0.55"
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="steam-wisp-delayed"
                    />
                  </motion.g>
                </g>

                {/* OBJECT 8: HOODIE DRAPED ON THE DESK CHAIR (foreground left -> Built After 5) */}
                <g
                  opacity={hoveredId && hoveredId !== "hoodie" ? 0.82 : 1}
                  className="transition-opacity duration-200"
                >
                  <motion.g
                    animate={
                      hoveredId === "hoodie" && !prefersReducedMotion
                        ? { y: -6 }
                        : { y: 0 }
                    }
                  >
                    {/* Chair backrest top curve */}
                    <rect
                      x="78"
                      y="386"
                      width="134"
                      height="42"
                      rx="14"
                      fill="#181F2E"
                      stroke="#2E3A56"
                      strokeWidth="2"
                    />
                    {/* Heavyweight hoodie draped naturally over the chair */}
                    <path
                      d="M96 404C112 392 178 392 194 404L224 468L196 484L186 454V606H104V454L94 484L66 468L96 404Z"
                      fill="#262026"
                      stroke={hoveredId === "hoodie" ? "#FFD485" : "#D96B43"}
                      strokeWidth={hoveredId === "hoodie" ? "2.8" : "2"}
                      strokeLinejoin="round"
                    />
                    {/* Hood folds & drawstrings */}
                    <path
                      d="M118 404C126 426 164 426 172 404"
                      fill="#1B161B"
                      stroke="#C8BEA8"
                      strokeWidth="1.6"
                    />
                    <line x1="136" y1="422" x2="134" y2="458" stroke="#F6EFE2" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="154" y1="422" x2="156" y2="454" stroke="#F6EFE2" strokeWidth="1.8" strokeLinecap="round" />
                    {/* Woven "BUILT AFTER 5" patch on hoodie */}
                    <rect
                      x="119"
                      y="478"
                      width="52"
                      height="26"
                      rx="3"
                      fill="#151216"
                      stroke="#F5B857"
                      strokeWidth="1.5"
                    />
                    <text
                      x="145"
                      y="495"
                      textAnchor="middle"
                      fill="#F5B857"
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="Georgia, serif"
                    >
                      BA5
                    </text>
                  </motion.g>
                </g>

                {/* 6. DYNAMIC SHIFTING LIGHT CONE OVERLAY (Zara-style warm lamp beam) */}
                {lampOn && (
                  <motion.path
                    initial={false}
                    animate={{ d: beamPath }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 170, damping: 24 }
                    }
                    fill="url(#lampBeamGrad)"
                    style={{ mixBlendMode: "screen", pointerEvents: "none" }}
                  />
                )}

                {/* 7. ARTICULATED ARCHITECT DESK LAMP (Clamped cleanly on walnut desk edge between chair & server) */}
                <g>
                  {/* Desk clamp on back walnut edge */}
                  <rect x="224" y="443" width="22" height="20" rx="3" fill="#2B3346" stroke="#C8BEA8" strokeWidth="1.6" />
                  {/* Lower & upper articulated arms */}
                  <line x1="233" y1="443" x2="196" y2="276" stroke="#C8BEA8" strokeWidth="5" strokeLinecap="round" />
                  <line x1="239" y1="443" x2="204" y2="279" stroke="#8C8475" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="199" cy="277" r="7" fill="#D96B43" stroke="#F6EFE2" strokeWidth="1.8" />
                  <line x1="199" y1="277" x2="246" y2="156" stroke="#C8BEA8" strokeWidth="5" strokeLinecap="round" />
                  <circle cx="246" cy="156" r="6" fill="#D96B43" stroke="#F6EFE2" strokeWidth="1.8" />

                  {/* Pivoting lamp dome & glowing bulb */}
                  <motion.g
                    animate={{ rotate: lampOn ? shadeAngle : 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 180, damping: 20 }
                    }
                    style={{ originX: "246px", originY: "156px" }}
                  >
                    {lampOn && (
                      <circle cx="270" cy="172" r="14" fill="#FFD485" opacity="0.95" />
                    )}
                    <path
                      d="M232 148C248 134 280 142 294 166L246 188C232 172 226 156 232 148Z"
                      fill="#D96B43"
                      stroke="#F6EFE2"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </motion.g>
                </g>
              </svg>

              {/* REAL ACCESSIBLE BUTTON HITBOXES & FLOATING CALLOUT LABELS */}
              {PORTFOLIO.deskObjects.map((obj) => {
                const box = OBJECT_HITBOXES[obj.id];
                const isActive = hoveredId === obj.id;

                return (
                  <button
                    key={obj.id}
                    type="button"
                    aria-label={`${obj.objectName} — Go to ${obj.destinationLabel}`}
                    onMouseEnter={() => setHoveredId(obj.id)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === obj.id ? null : prev))}
                    onFocus={() => setHoveredId(obj.id)}
                    onBlur={() => setHoveredId((prev) => (prev === obj.id ? null : prev))}
                    onClick={() => handleTriggerObject(obj)}
                    style={{
                      left: box.left,
                      top: box.top,
                      width: box.width,
                      height: box.height,
                    }}
                    className="group absolute z-20 rounded-xl cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:bg-amber/10 transition-colors"
                  >
                    {/* Floating Callout Pill on Hover / Keyboard Focus */}
                    <span
                      className={`pointer-events-none absolute -top-11 ${
                        box.labelAlign === "left"
                          ? "left-0"
                          : box.labelAlign === "right"
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2"
                      } whitespace-nowrap px-3 py-1.5 rounded-lg bg-night/95 border border-amber text-cream shadow-lampGlow transition-all duration-200 flex items-center gap-2 ${
                        isActive
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-1.5"
                      }`}
                    >
                      <span className="font-serif text-base text-amberBright">
                        {obj.destinationLabel}
                      </span>
                      <span className="font-mono text-[10px] text-creamMuted uppercase">
                        ({obj.objectName}) →
                      </span>
                    </span>
                  </button>
                );
              })}
            </motion.div>

            {/* Bottom Live Terminal Caption Bar under the desk */}
            <div className="px-5 py-3 bg-[#0B0F1A] border-t border-nightBorder flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-creamMuted truncate">
                <span className="text-amber shrink-0">&gt;</span>
                <span aria-live="polite" className="truncate text-cream">
                  {activeObj
                    ? activeObj.whisper
                    : "desk ready — hover an object (laptop, raspberry pi, phone, server, hoodie, notebook, globe, mug)"}
                </span>
              </div>

              {/* Quick plain-text object chips for instant keyboard/recruiter scanning */}
              <div className="flex flex-wrap items-center gap-1.5">
                {PORTFOLIO.deskObjects.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onMouseEnter={() => setHoveredId(obj.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(obj.id)}
                    onClick={() => handleTriggerObject(obj)}
                    className={`px-2 py-0.5 rounded text-[11px] transition-colors border ${
                      hoveredId === obj.id
                        ? "bg-amber text-night border-amber font-medium"
                        : "bg-nightSurface text-creamMuted border-nightBorder hover:text-cream hover:border-amber/60"
                    }`}
                  >
                    {obj.destinationLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================
            MOBILE VERTICAL TAPPABLE ILLUSTRATED STACK (< md)
        ================================================================= */}
        <div className="md:hidden space-y-3">
          {/* Cozy Mobile Night Window + Warm Lamp Mini Banner */}
          <div className="rounded-xl border border-nightBorder bg-nightSurface p-4 relative overflow-hidden">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] text-amber flex items-center gap-1.5">
                  <span>{PORTFOLIO.meta.terminalPrompt}</span>
                  <span className="terminal-cursor" aria-hidden="true" />
                </div>
                <p className="text-xs text-creamMuted mt-1">
                  Tap any object on my night desk to explore:
                </p>
              </div>
              {/* Mini moon & window icon */}
              <svg viewBox="0 0 60 42" fill="none" aria-hidden="true" className="w-14 h-10 shrink-0">
                <rect x="2" y="2" width="56" height="38" rx="4" fill="#162238" stroke="#2A3550" strokeWidth="2" />
                <circle cx="44" cy="14" r="6" fill="#FFD485" />
                <circle cx="41" cy="12" r="5" fill="#162238" />
                <path d="M4 38V26H16V20H28V29H40V22H56V38H4Z" fill="#0E131F" />
                <rect x="20" y="24" width="3" height="4" fill="#F5B857" />
                <rect x="45" y="26" width="3" height="4" fill="#FFD485" />
              </svg>
            </div>
          </div>

          {/* Tappable Illustrated Object Stack */}
          <div className="grid grid-cols-1 gap-2.5">
            {PORTFOLIO.deskObjects.map((obj) => (
              <button
                key={obj.id}
                type="button"
                onClick={() => onSelectObject(obj.targetSection, obj.spotlightProjectId)}
                className="w-full text-left rounded-xl border border-nightBorder bg-nightSurface hover:border-amber active:bg-nightCard p-3.5 flex items-center gap-3.5 transition-colors"
              >
                <div className="p-2 rounded-lg bg-night border border-nightBorder/80">
                  <MobileObjectThumbnail id={obj.id} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-xl text-cream leading-tight">
                      {obj.destinationLabel}
                    </span>
                    <span className="font-mono text-xs text-amber shrink-0">
                      open →
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-creamMuted truncate mt-0.5">
                    {obj.objectName}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
