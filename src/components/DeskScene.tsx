"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PORTFOLIO, DeskObjectId, DeskObjectItem } from "@/content/portfolio";
import { StylizedAdrianPortrait } from "./HandDrawnIcons";
import { Volume2, VolumeX } from "lucide-react";

interface DeskSceneProps {
  onSelectObject: (targetSection: string, spotlightProjectId?: string) => void;
}

/** Deterministic dust particles inside the lamp cone area (x: 100..1120, y: 185..545) */
const DUST_PARTICLES = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  cx: 130 + ((i * 97) % 960),
  cy: 195 + ((i * 61) % 335),
  r: 0.85 + (i % 3) * 0.45,
  dur: `${6 + (i % 5) * 1.4}s`,
  delay: `${(i % 7) * 0.65}s`,
}));

/** Percentage hitbox positions matching the 1200x660 SVG illustration coordinates */
const OBJECT_HITBOXES: Record<
  DeskObjectId,
  {
    left: string;
    top: string;
    width: string;
    height: string;
    labelAlign?: "left" | "center" | "right";
  }
> = {
  hoodie: { left: "4.8%", top: "57.5%", width: "14.5%", height: "36.5%", labelAlign: "left" },
  server: { left: "21.2%", top: "62.5%", width: "10.2%", height: "12%", labelAlign: "center" },
  laptop: { left: "34.5%", top: "50%", width: "18.5%", height: "25%", labelAlign: "center" },
  pi: { left: "54%", top: "62.5%", width: "8%", height: "13%", labelAlign: "center" },
  phone: { left: "62.8%", top: "59%", width: "6.2%", height: "15.5%", labelAlign: "center" },
  notebook: { left: "69.5%", top: "69.5%", width: "12%", height: "15%", labelAlign: "center" },
  globe: { left: "75.8%", top: "43.5%", width: "9.8%", height: "23%", labelAlign: "center" },
  mug: { left: "83.5%", top: "64.5%", width: "9.2%", height: "18%", labelAlign: "right" },
  camera: { left: "92.8%", top: "63%", width: "5.8%", height: "16%", labelAlign: "right" },
};

function MobileObjectThumbnail({ id }: { id: DeskObjectId }) {
  switch (id) {
    case "laptop":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <rect x="10" y="7" width="36" height="23" rx="3" fill="#151F33" stroke="#DCE2EE" strokeWidth="1.7" />
          <rect x="14" y="11" width="16" height="4" rx="1" fill="#F5B857" />
          <rect x="14" y="18" width="24" height="3" rx="1" fill="#7FB088" />
          <path d="M5 31H51L47 36H9L5 31Z" fill="#253149" stroke="#C7D0DF" strokeWidth="1.4" />
        </svg>
      );
    case "pi":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <rect x="9" y="8" width="38" height="28" rx="5" fill="#1B3027" stroke="#7FB088" strokeWidth="1.7" />
          <rect x="15" y="14" width="26" height="16" rx="3" fill="#0D121D" stroke="#F5B857" strokeWidth="1.3" />
          <circle cx="23" cy="21" r="1.8" fill="#FFD485" />
          <circle cx="33" cy="21" r="1.8" fill="#FFD485" />
          <path d="M25 25.5C27 27.5 29 27.5 31 25.5" stroke="#FFD485" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "server":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          {/* ZimaBoard mini box */}
          <rect x="8" y="14" width="40" height="18" rx="3" fill="#1F2735" stroke="#C7D0DF" strokeWidth="1.6" />
          <line x1="14" y1="18" x2="14" y2="25" stroke="#4D5B75" strokeWidth="1.6" />
          <line x1="19" y1="18" x2="19" y2="25" stroke="#4D5B75" strokeWidth="1.6" />
          <line x1="24" y1="18" x2="24" y2="25" stroke="#4D5B75" strokeWidth="1.6" />
          <line x1="29" y1="18" x2="29" y2="25" stroke="#4D5B75" strokeWidth="1.6" />
          <rect x="13" y="28" width="18" height="2" rx="1" fill="#5BA4E5" />
        </svg>
      );
    case "phone":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <rect x="18" y="4" width="20" height="36" rx="4" fill="#141D2F" stroke="#DCE2EE" strokeWidth="1.7" />
          <rect x="21.5" y="11" width="13" height="8" rx="1.5" fill="#F5B857" />
          <line x1="22" y1="24" x2="34" y2="24" stroke="#7FB088" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="22" y1="29" x2="30" y2="29" stroke="#9EA7B8" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "hoodie":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <path
            d="M19 10L10 18L14 24L18 20V37H38V20L42 24L46 18L37 10C34 7 31 6 28 6C25 6 22 7 19 10Z"
            fill="#101217"
            stroke="#454A57"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <text x="28" y="26.5" textAnchor="middle" fill="#D8CFC0" fontSize="6.8" fontFamily="Georgia, serif">
            BA5
          </text>
        </svg>
      );
    case "notebook":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <rect x="11" y="8" width="34" height="28" rx="2.5" fill="#F7F1E3" stroke="#9EA7B8" strokeWidth="1.5" />
          <line x1="28" y1="8" x2="28" y2="36" stroke="#8C8270" strokeWidth="1.3" />
          <line x1="15" y1="16" x2="24" y2="16" stroke="#4A4E5A" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="15" y1="22" x2="23" y2="22" stroke="#4A4E5A" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="32" y1="16" x2="41" y2="16" stroke="#4A4E5A" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M34 29L43 17" stroke="#C96A46" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <circle cx="28" cy="20" r="12" fill="#16243B" stroke="#F5B857" strokeWidth="1.7" />
          <path d="M21 17C24 15 26 18 27 21C28 24 25 27 22 26" stroke="#7FB088" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M31 14C34 15 36 18 34 22" stroke="#7FB088" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M21 37H35M28 32V37" stroke="#C8BEA8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "mug":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <rect x="9" y="16" width="17" height="17" rx="2" transform="rotate(-6 9 16)" fill="#F6DF96" />
          <rect x="27" y="16" width="16" height="19" rx="3" fill="#C96A46" stroke="#E6DFCF" strokeWidth="1.5" />
          <path d="M43 20H46C48 20 49 21.5 49 23.5C49 25.5 48 27 46 27H43" stroke="#E6DFCF" strokeWidth="1.5" />
        </svg>
      );
    case "camera":
      return (
        <svg viewBox="0 0 56 44" fill="none" aria-hidden="true" className="w-11 h-9 shrink-0">
          <rect x="15" y="9" width="26" height="18" rx="3.5" fill="#171B24" stroke="#C7D0DF" strokeWidth="1.6" />
          <circle cx="32" cy="18" r="5.5" fill="#0D121D" stroke="#5BA4E5" strokeWidth="1.5" />
          <circle cx="20" cy="14" r="1.5" fill="#D96B43" />
          <path d="M28 27L20 39M28 27V39M28 27L36 39" stroke="#9EA7B8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function DeskScene({ onSelectObject }: DeskSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<DeskObjectId | null>(null);
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [zoomTarget, setZoomTarget] = useState<DeskObjectId | null>(null);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [typedCmd, setTypedCmd] = useState<string>("$ build --after-5");
  const [toluBlink, setToluBlink] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const fullCmd = "$ build --after-5";

  // Typewriter effect on the laptop terminal screen
  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedCmd(fullCmd);
      return;
    }
    setTypedCmd("$ ");
    let idx = 2;
    const timer = setInterval(() => {
      idx += 1;
      setTypedCmd(fullCmd.slice(0, idx));
      if (idx >= fullCmd.length) {
        clearInterval(timer);
      }
    }, 95);
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  // Occasional natural blink for Tolu (Raspberry Pi OLED face)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = setInterval(() => {
      setToluBlink(true);
      setTimeout(() => setToluBlink(false), 160);
    }, 4300);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  // Optional tactile mechanical lamp-switch click sound (muted by default)
  const playLampClick = useCallback(
    (turningOn: boolean) => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(turningOn ? 1250 : 880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
          turningOn ? 420 : 260,
          ctx.currentTime + 0.028
        );
        gain.gain.setValueAtTime(0.11, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.032);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.035);
      } catch {
        // Ignore audio errors cleanly
      }
    },
    [soundEnabled]
  );

  const toggleLamp = () => {
    setLampOn((prev) => {
      const next = !prev;
      playLampClick(next);
      return next;
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setParallax({ x: nx, y: ny });
  };

  const handleMouseLeaveScene = () => {
    setParallax({ x: 0, y: 0 });
  };

  const activeObj: DeskObjectItem | undefined = PORTFOLIO.deskObjects.find(
    (o) => o.id === hoveredId
  );

  // Lamp bulb origin in SVG coordinates (1200 x 660)
  const lampOrigin = { x: 268, y: 168 };
  const restingTarget = { x: 560, y: 472, spread: 360 };
  const currentTarget = activeObj ? activeObj.beamTarget : restingTarget;

  const leftConeX = Math.max(15, currentTarget.x - currentTarget.spread);
  const rightConeX = Math.min(1185, currentTarget.x + currentTarget.spread);
  const coneBottomY = Math.min(620, currentTarget.y + 52);
  const beamPath = `M ${lampOrigin.x} ${lampOrigin.y} L ${leftConeX} ${coneBottomY} L ${rightConeX} ${coneBottomY} Z`;

  // Wide atmospheric outer volumetric haze cone
  const outerLeftX = Math.max(0, leftConeX - 75);
  const outerRightX = Math.min(1200, rightConeX + 75);
  const outerBeamPath = `M ${lampOrigin.x} ${lampOrigin.y} L ${outerLeftX} ${coneBottomY + 18} L ${outerRightX} ${coneBottomY + 18} Z`;

  // Subtle lamp head tilt toward active object
  const dx = currentTarget.x - lampOrigin.x;
  const dy = currentTarget.y - lampOrigin.y;
  const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI - 55;
  const shadeAngle = Math.max(-20, Math.min(28, rawAngle * 0.35));

  const handleTriggerObject = (obj: DeskObjectItem) => {
    if (obj.externalHref) {
      window.open(obj.externalHref, "_blank", "noopener,noreferrer");
      return;
    }
    if (!obj.targetSection) return;

    if (!prefersReducedMotion) {
      setZoomTarget(obj.id);
      setTimeout(() => {
        onSelectObject(obj.targetSection!, obj.spotlightProjectId);
      }, 200);
      setTimeout(() => {
        setZoomTarget(null);
      }, 720);
    } else {
      onSelectObject(obj.targetSection, obj.spotlightProjectId);
    }
  };

  const zoomOriginObj = zoomTarget ? OBJECT_HITBOXES[zoomTarget] : null;
  const chipBarObjects = PORTFOLIO.deskObjects.filter((o) => o.showInChipBar !== false);

  // Subtle 4-layer parallax pixel offsets (max ~7px)
  const pWall = prefersReducedMotion
    ? undefined
    : `translate3d(${(-parallax.x * 2.5).toFixed(1)}px, ${(-parallax.y * 1.5).toFixed(1)}px, 0)`;
  const pWindow = prefersReducedMotion
    ? undefined
    : `translate3d(${(-parallax.x * 4.5).toFixed(1)}px, ${(-parallax.y * 2.5).toFixed(1)}px, 0)`;
  const pDesk = prefersReducedMotion
    ? undefined
    : `translate3d(${(parallax.x * 2.6).toFixed(1)}px, ${(parallax.y * 1.5).toFixed(1)}px, 0)`;
  const pForeground = prefersReducedMotion
    ? undefined
    : `translate3d(${(parallax.x * 5.8).toFixed(1)}px, ${(parallax.y * 2.6).toFixed(1)}px, 0)`;

  /** Reusable SVG artwork so mobile can also render a crisp static atmospheric crop */
  const renderDeskIllustrationSvg = (isMobileCrop: boolean) => (
    <svg
      viewBox={isMobileCrop ? "205 62 935 535" : "0 0 1200 660"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Cinematic late-night illustration of Adrian's desk at 11pm with a warm tungsten architect lamp, rain-speckled window overlooking city lights, ZimaBoard home server, laptop, smiling Tolu Raspberry Pi, phone, globe, spiral notebook, black BA5 hoodie, framed portrait, and mini-tripod action camera."
      className="w-full h-full block"
    >
      <defs>
        {/* Soft blur filters for volumetric lamp beam & real light falloff */}
        <filter id={isMobileCrop ? "beamBlurM" : "beamBlur"} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id={isMobileCrop ? "falloffBlurM" : "falloffBlur"} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="38" />
        </filter>
        <filter id={isMobileCrop ? "glowBlurM" : "glowBlur"} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>

        {/* Volumetric tungsten lamp cone gradients */}
        <linearGradient id={isMobileCrop ? "lampCoreM" : "lampCoreGrad"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE1A3" stopOpacity="0.44" />
          <stop offset="45%" stopColor="#F5B857" stopOpacity="0.19" />
          <stop offset="100%" stopColor="#F5B857" stopOpacity="0.0" />
        </linearGradient>
        <linearGradient id={isMobileCrop ? "lampHazeM" : "lampHazeGrad"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD485" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#E59A3C" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#E59A3C" stopOpacity="0" />
        </linearGradient>

        {/* Warm tungsten pool on the walnut desk */}
        <radialGradient id={isMobileCrop ? "deskPoolM" : "deskPoolGrad"} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD88E" stopOpacity="0.34" />
          <stop offset="58%" stopColor="#F5B857" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#F5B857" stopOpacity="0" />
        </radialGradient>

        {/* Screen glow gradients cast onto desk even when lamp is OFF */}
        <radialGradient id="laptopDeskGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7DA9F0" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#F5B857" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#7DA9F0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="piDeskGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD485" stopOpacity="0.32" />
          <stop offset="60%" stopColor="#7FB088" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#7FB088" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="phoneDeskGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5B857" stopOpacity="0.24" />
          <stop offset="65%" stopColor="#6D95E0" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#6D95E0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moonHaloGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE5A8" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#9AB8F5" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#9AB8F5" stopOpacity="0" />
        </radialGradient>

        {/* Night window sky */}
        <linearGradient id="nightSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070C18" />
          <stop offset="60%" stopColor="#0F1B33" />
          <stop offset="100%" stopColor="#182949" />
        </linearGradient>

        {/* Laptop screen display */}
        <linearGradient id="laptopScreenGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#192742" />
          <stop offset="100%" stopColor="#101829" />
        </linearGradient>

        {/* Faint cutting-mat grid pattern on desk pad */}
        <pattern id={isMobileCrop ? "padGridM" : "padGrid"} width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#8BA3CC" strokeOpacity="0.09" strokeWidth="0.8" />
        </pattern>

        {/* Window glass clip path so drifting rain stays cleanly inside panes */}
        <clipPath id={isMobileCrop ? "winGlassClipM" : "winGlassClip"}>
          <rect x="756" y="72" width="338" height="230" rx="3" />
        </clipPath>

        {/* Active lamp cone clip path for drifting volumetric dust motes */}
        {!isMobileCrop && (
          <clipPath id="activeLampConeClip">
            <path d={outerBeamPath} />
          </clipPath>
        )}

        {/* Dynamic Luminance Mask for REAL LIGHT FALLOFF:
            White = cool blue midnight shadow applied;
            Black blurred cone & pool = warm lit cutout where objects stay saturated! */}
        <mask id={isMobileCrop ? "coolShadowMaskM" : "coolShadowMask"}>
          <rect width="1200" height="660" fill="white" />
          {lampOn && (
            <g filter={`url(#${isMobileCrop ? "falloffBlurM" : "falloffBlur"})`}>
              <path d={outerBeamPath} fill="black" />
              <ellipse
                cx={currentTarget.x}
                cy={currentTarget.y + 15}
                rx={currentTarget.spread * 1.15}
                ry={115}
                fill="black"
              />
              {/* Keep lamp head area warmly lit too */}
              <circle cx={lampOrigin.x} cy={lampOrigin.y} r="85" fill="black" />
            </g>
          )}
        </mask>

        {/* Cinematic edge vignette */}
        <radialGradient id="roomVignette" cx="50%" cy="48%" r="62%">
          <stop offset="60%" stopColor="#050811" stopOpacity="0" />
          <stop offset="100%" stopColor="#04070F" stopOpacity="0.62" />
        </radialGradient>
      </defs>

      {/* ===================================================================
          PARALLAX LAYER 1: BACK WALL, WAINSCOTING, BA5 POSTER & PORTRAIT FRAME
      =================================================================== */}
      <g style={isMobileCrop ? undefined : { transform: pWall, transition: "transform 0.18s ease-out" }}>
        {/* Deep moody navy-charcoal room wall */}
        <rect x="-30" y="-30" width="1260" height="450" fill="#0E1525" />
        {/* Lower wall wainscoting with subtle vertical panel molding */}
        <rect x="-30" y="408" width="1260" height="270" fill="#0A0F1B" />
        <line x1="-30" y1="408" x2="1230" y2="408" stroke="#1B253B" strokeWidth="2" />
        {[120, 280, 440, 600, 760, 920, 1080].map((wx) => (
          <line key={wx} x1={wx} y1="412" x2={wx} y2="465" stroke="#121A2B" strokeWidth="1.5" />
        ))}

        {/* WALL POSTER: Built After 5 — "17:00 — EST. 2027" */}
        <g>
          {/* Drop shadow behind frame */}
          <rect x="339" y="81" width="132" height="172" rx="4" fill="#060912" opacity="0.65" />
          <rect
            x="334"
            y="76"
            width="132"
            height="170"
            rx="3"
            fill="#141A29"
            stroke="#2B2420"
            strokeWidth="5"
          />
          {/* Warm museum mat stock */}
          <rect x="347" y="90" width="106" height="142" fill="#EFE7D8" />
          {/* Minimalist monochrome architectural graphic */}
          <rect x="362" y="106" width="76" height="62" fill="#13151B" />
          <circle cx="400" cy="137" r="16" fill="#D8CFC0" />
          <path d="M362 145H438" stroke="#13151B" strokeWidth="2.5" />
          <text
            x="400"
            y="191"
            textAnchor="middle"
            fill="#14161D"
            fontSize="16"
            fontWeight="bold"
            fontFamily="Georgia, serif"
            letterSpacing="1"
          >
            17:00
          </text>
          <line x1="370" y1="199" x2="430" y2="199" stroke="#14161D" strokeOpacity="0.35" strokeWidth="1" />
          <text
            x="400"
            y="213"
            textAnchor="middle"
            fill="#3F434E"
            fontSize="7.5"
            fontFamily="monospace"
            letterSpacing="1.4"
          >
            EST. 2027
          </text>
          <text
            x="400"
            y="224"
            textAnchor="middle"
            fill="#6E727D"
            fontSize="5.6"
            fontFamily="monospace"
            letterSpacing="0.8"
          >
            BUILT AFTER 5
          </text>
        </g>

        {/* FRAMED STYLIZED ILLUSTRATED PORTRAIT ON THE WALL
            (Short dark hair, glasses, light mustache, suit & burgundy tie) */}
        <g>
          <rect x="520" y="95" width="136" height="154" rx="4" fill="#060912" opacity="0.65" />
          <rect
            x="515"
            y="90"
            width="136"
            height="152"
            rx="3"
            fill="#241B17"
            stroke="#3B2C24"
            strokeWidth="5"
          />
          {/* Cream inner mat */}
          <rect x="527" y="102" width="112" height="128" fill="#EAE1D0" />
          {/* Nested Stylized Portrait SVG */}
          <svg x="533" y="108" width="100" height="114" viewBox="0 0 160 180">
            <StylizedAdrianPortrait />
          </svg>
        </g>
      </g>

      {/* ===================================================================
          PARALLAX LAYER 2: NIGHT WINDOW, SOFT MOON GLOW, SKYLINE & RAIN
      =================================================================== */}
      <g style={isMobileCrop ? undefined : { transform: pWindow, transition: "transform 0.18s ease-out" }}>
        {/* Window frame shadow */}
        <rect x="746" y="64" width="368" height="260" rx="6" fill="#060911" opacity="0.6" />
        {/* Outer wooden window casing */}
        <rect
          x="742"
          y="58"
          width="366"
          height="258"
          rx="6"
          fill="#151D2E"
          stroke="#25324C"
          strokeWidth="4"
        />
        {/* Night sky glass pane */}
        <rect x="756" y="72" width="338" height="230" rx="3" fill="url(#nightSkyGrad)" />

        {/* Softly glowing crescent moon */}
        <circle cx="1028" cy="122" r="46" fill="url(#moonHaloGrad)" />
        <circle cx="1028" cy="122" r="20" fill="#FFE6A8" opacity="0.95" />
        <circle cx="1019" cy="116" r="17.5" fill="#0C1529" />

        {/* Subtle distant stars */}
        <circle cx="792" cy="106" r="1.3" fill="#DCE6F7" opacity="0.7" />
        <circle cx="848" cy="94" r="1.5" fill="#FFE6A8" opacity="0.8" />
        <circle cx="905" cy="126" r="1.2" fill="#DCE6F7" opacity="0.6" />
        <circle cx="956" cy="98" r="1.4" fill="#DCE6F7" opacity="0.75" />

        {/* Distant City Skyline Silhouette */}
        <path
          d="M756 302V232H796V204H842V242H866V186H922V226H952V198H1004V236H1034V210H1094V302H756Z"
          fill="#080D19"
        />
        {/* Warm lit apartment windows (remain softly glowing even when desk lamp is turned off!) */}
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
            width="7.5"
            height="9.5"
            rx="1"
            fill={idx % 3 === 0 ? "#FFE09E" : "#E8A94E"}
            opacity={idx % 2 === 0 ? "0.82" : "0.48"}
          />
        ))}

        {/* Slow diagonal rain streaks drifting down the window glass */}
        <g clipPath={`url(#${isMobileCrop ? "winGlassClipM" : "winGlassClip"})`}>
          <g className="rain-streak-1">
            <line x1="808" y1="95" x2="796" y2="132" stroke="#B9CBE8" strokeWidth="1.1" strokeLinecap="round" />
            <line x1="965" y1="115" x2="953" y2="152" stroke="#B9CBE8" strokeWidth="1.1" strokeLinecap="round" />
            <line x1="1062" y1="145" x2="1050" y2="182" stroke="#B9CBE8" strokeWidth="1.1" strokeLinecap="round" />
          </g>
          <g className="rain-streak-2">
            <line x1="862" y1="128" x2="850" y2="168" stroke="#B9CBE8" strokeWidth="1.1" strokeLinecap="round" />
            <line x1="1012" y1="158" x2="1000" y2="195" stroke="#B9CBE8" strokeWidth="1.1" strokeLinecap="round" />
          </g>
          <g className="rain-streak-3">
            <line x1="784" y1="168" x2="773" y2="204" stroke="#B9CBE8" strokeWidth="1.1" strokeLinecap="round" />
            <line x1="904" y1="96" x2="893" y2="134" stroke="#B9CBE8" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        </g>

        {/* Window mullions & wooden sill */}
        <line x1="925" y1="72" x2="925" y2="302" stroke="#151D2E" strokeWidth="6" />
        <line x1="756" y1="188" x2="1094" y2="188" stroke="#151D2E" strokeWidth="6" />
        <rect x="730" y="312" width="390" height="12" rx="3" fill="#231A16" stroke="#362821" strokeWidth="1.5" />

        {/* Small potted houseplant on window sill */}
        <path d="M768 286H796L792 312H772L768 286Z" fill="#7D4430" />
        <path d="M782 286C772 270 756 268 754 256C768 256 778 268 782 286Z" fill="#466E53" />
        <path d="M782 286C784 266 798 258 806 250C806 265 794 276 782 286Z" fill="#689874" />
        <path d="M782 286C778 266 782 248 786 242C791 254 788 271 782 286Z" fill="#568262" />
      </g>

      {/* ===================================================================
          PARALLAX LAYER 3: WALNUT DESK, CUTTING MAT, DROOPING CABLES & HARDWARE
      =================================================================== */}
      <g style={isMobileCrop ? undefined : { transform: pDesk, transition: "transform 0.16s ease-out" }}>
        {/* Under-desk deep shadow */}
        <rect x="35" y="604" width="1130" height="60" fill="#060911" />

        {/* Drooping braided cable dipping gently below the front/left desk edge */}
        <path
          d="M335 466C360 495 352 624 392 624C432 624 426 492 446 482"
          stroke="#2E3B55"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Walnut Desk Tabletop with subtle wood-grain lines */}
        <polygon
          points="45,455 1155,455 1190,585 10,585"
          fill="#261B16"
          stroke="#3B2A22"
          strokeWidth="2"
        />
        {/* Subtle horizontal wood grain streaks */}
        <path d="M90 478C260 474 420 481 610 477" stroke="#33241D" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M680 486C840 483 980 489 1125 485" stroke="#33241D" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M65 538C240 534 390 542 540 537" stroke="#1E1511" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M790 556C930 552 1040 558 1158 554" stroke="#1E1511" strokeWidth="1.6" strokeLinecap="round" />

        {/* Front walnut desk bevel */}
        <rect x="10" y="585" width="1180" height="21" rx="3" fill="#32241D" />
        <line x1="14" y1="586" x2="1186" y2="586" stroke="#473429" strokeWidth="1.2" />

        {/* Center desk pad / cutting mat with faint grid lines */}
        <polygon
          points="376,470 856,470 876,562 356,562"
          fill="#131B2A"
          stroke="#26334D"
          strokeWidth="1.5"
        />
        <polygon
          points="376,470 856,470 876,562 356,562"
          fill={`url(#${isMobileCrop ? "padGridM" : "padGrid"})`}
        />

        {/* SCREEN GLOWS CAST ONTO DESK SURFACE (visible both Lamp ON and Lamp OFF!) */}
        <ellipse cx="522" cy="505" rx="130" ry="34" fill="url(#laptopDeskGlow)" />
        <ellipse cx="694" cy="496" rx="68" ry="24" fill="url(#piDeskGlow)" />
        <ellipse cx="786" cy="498" rx="48" ry="20" fill="url(#phoneDeskGlow)" />
        <ellipse cx="316" cy="476" rx="52" ry="14" fill="#5BA4E5" opacity="0.16" />

        {/* WARM LAMP POOL ON THE DESK */}
        {lampOn && (
          <motion.ellipse
            initial={false}
            animate={{
              cx: currentTarget.x,
              cy: Math.min(556, currentTarget.y + 30),
              rx: currentTarget.spread * 0.95,
              ry: 64,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 170, damping: 24 }
            }
            fill={`url(#${isMobileCrop ? "deskPoolM" : "deskPoolGrad"})`}
          />
        )}

        {/* Braided LAN / power cables linking ZimaBoard <-> Laptop <-> Tolu Pi */}
        <path
          d="M366 456C388 458 396 472 420 472"
          stroke="#4F7CAC"
          strokeOpacity="0.65"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M622 470C636 470 644 464 654 464"
          stroke="#7FB088"
          strokeOpacity="0.6"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* OBJECT: ZIMABOARD HOME SERVER (compact silver/gunmetal + blue single-board server, labeled "homelab") */}
        <motion.g
          animate={hoveredId === "server" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          {/* Compact horizontal ZimaBoard chassis */}
          <rect
            x="262"
            y="422"
            width="106"
            height="48"
            rx="6"
            fill="#1D2432"
            stroke={hoveredId === "server" ? "#FFD485" : "#AEB8CA"}
            strokeWidth={hoveredId === "server" ? "2.4" : "1.6"}
          />
          {/* Top black heatsink fin array */}
          <rect x="270" y="428" width="90" height="21" rx="2" fill="#10151F" />
          {[277, 285, 293, 301, 309, 317, 325, 333, 341, 349, 355].map((fx) => (
            <line key={fx} x1={fx} y1="430" x2={fx} y2="447" stroke="#364258" strokeWidth="2" />
          ))}
          {/* Translucent icy-blue ZimaBoard front accent bar + dual Ethernet LEDs */}
          <rect x="270" y="455" width="42" height="4.5" rx="2" fill="#5BA4E5" />
          <circle cx="320" cy="457" r="2.2" fill="#7FB088" />
          <circle cx="328" cy="457" r="2.2" fill="#F5B857" />
          <text x="348" y="460" textAnchor="middle" fill="#C7D0DF" fontSize="6.6" fontFamily="monospace">
            homelab
          </text>
        </motion.g>

        {/* OBJECT: LAPTOP (Projects — typing "$ build --after-5" + blinking cursor) */}
        <motion.g
          animate={hoveredId === "laptop" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          <rect
            x="426"
            y="338"
            width="192"
            height="124"
            rx="8"
            fill="#101624"
            stroke={hoveredId === "laptop" ? "#FFD485" : "#C7D0DF"}
            strokeWidth={hoveredId === "laptop" ? "2.5" : "1.8"}
          />
          <rect x="436" y="348" width="172" height="104" rx="4" fill="url(#laptopScreenGrad)" />
          {/* Editorial project cards on screen */}
          <rect x="448" y="360" width="68" height="36" rx="4" fill="#21314F" />
          <rect x="454" y="367" width="38" height="4.5" rx="2" fill="#F5B857" />
          <rect x="454" y="376" width="52" height="3.5" rx="1.5" fill="#DCE2EE" opacity="0.7" />
          <rect x="524" y="360" width="72" height="36" rx="4" fill="#1B2E29" />
          <rect x="530" y="367" width="44" height="4.5" rx="2" fill="#7FB088" />
          <rect x="448" y="404" width="148" height="36" rx="4" fill="#131B2D" />
          <text x="458" y="426" fill="#FFD485" fontSize="10.2" fontFamily="monospace">
            {typedCmd}
          </text>
          {/* Blinking cursor on laptop terminal */}
          <rect
            x={458 + typedCmd.length * 6.15}
            y="417"
            width="5.5"
            height="11"
            fill="#F5B857"
            opacity="0.9"
          />
          {/* Keyboard deck */}
          <polygon
            points="424,463 620,463 638,494 406,494"
            fill="#222D44"
            stroke={hoveredId === "laptop" ? "#FFD485" : "#8D9AB0"}
            strokeWidth="1.6"
          />
          <polygon points="500,480 544,480 548,490 496,490" fill="#172033" />
        </motion.g>

        {/* OBJECT: TOLU (Raspberry Pi with blinking face + "hey tolu?" speech bubble on hover) */}
        <motion.g
          animate={hoveredId === "pi" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          <rect
            x="652"
            y="428"
            width="84"
            height="60"
            rx="9"
            fill="#1A3026"
            stroke={hoveredId === "pi" ? "#FFD485" : "#7FB088"}
            strokeWidth={hoveredId === "pi" ? "2.5" : "1.8"}
          />
          {[664, 673, 682, 691, 700, 709, 718].map((px) => (
            <rect key={px} x={px} y="433" width="4" height="5.5" rx="1" fill="#F5B857" />
          ))}
          {/* Glowing OLED screen */}
          <rect
            x="665"
            y="443"
            width="58"
            height="35"
            rx="6"
            fill="#0A0F18"
            stroke="#F5B857"
            strokeWidth="1.6"
          />
          {hoveredId === "pi" ? (
            <>
              <path d="M678 458C680 454 684 454 686 458" stroke="#FFD485" strokeWidth="2.3" strokeLinecap="round" />
              <path d="M702 458C704 454 708 454 710 458" stroke="#FFD485" strokeWidth="2.3" strokeLinecap="round" />
              <path d="M688 466C692 471 696 471 700 466" stroke="#FFD485" strokeWidth="2.1" strokeLinecap="round" />
              {/* Tiny comic speech bubble: "hey tolu?" */}
              <g>
                <rect
                  x="698"
                  y="394"
                  width="72"
                  height="23"
                  rx="11.5"
                  fill="#F7F1E3"
                  stroke="#F5B857"
                  strokeWidth="1.5"
                />
                <polygon points="712,417 720,417 710,425" fill="#F7F1E3" />
                <text
                  x="734"
                  y="409"
                  textAnchor="middle"
                  fill="#151821"
                  fontSize="9.2"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  hey tolu?
                </text>
              </g>
            </>
          ) : toluBlink ? (
            <>
              {/* Blinking closed eyes */}
              <line x1="679" y1="459" x2="685" y2="459" stroke="#FFD485" strokeWidth="2" strokeLinecap="round" />
              <line x1="703" y1="459" x2="709" y2="459" stroke="#FFD485" strokeWidth="2" strokeLinecap="round" />
              <path d="M689 466C692 469 696 469 699 466" stroke="#FFD485" strokeWidth="1.9" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="682" cy="458" r="2.5" fill="#FFD485" />
              <circle cx="706" cy="458" r="2.5" fill="#FFD485" />
              <path d="M689 466C692 469 696 469 699 466" stroke="#FFD485" strokeWidth="1.9" strokeLinecap="round" />
            </>
          )}
        </motion.g>

        {/* OBJECT: PHONE ON WALNUT DOCK (MajorHub iOS) */}
        <motion.g
          animate={hoveredId === "phone" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          <polygon points="758,486 814,486 820,496 752,496" fill="#3C2B22" />
          <rect
            x="763"
            y="400"
            width="46"
            height="86"
            rx="8"
            fill="#101624"
            stroke={hoveredId === "phone" ? "#FFD485" : "#DCE2EE"}
            strokeWidth={hoveredId === "phone" ? "2.5" : "1.7"}
          />
          <line x1="780" y1="407" x2="792" y2="407" stroke="#9EA7B8" strokeWidth="2" strokeLinecap="round" />
          <rect x="770" y="415" width="32" height="17" rx="3" fill="#F5B857" />
          <rect x="770" y="437" width="32" height="13" rx="3" fill="#21314F" />
          <rect x="770" y="454" width="32" height="13" rx="3" fill="#1B3028" />
          <line x1="775" y1="476" x2="797" y2="476" stroke="#7FB088" strokeWidth="2" strokeLinecap="round" />
        </motion.g>

        {/* OBJECT: DESK GLOBE (Person of the world) */}
        <motion.g
          animate={hoveredId === "globe" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          <ellipse cx="965" cy="442" rx="31" ry="7.5" fill="#3B2B22" stroke="#9EA7B8" strokeWidth="1.2" />
          <line x1="965" y1="418" x2="965" y2="440" stroke="#D8B06A" strokeWidth="3.6" />
          <path
            d="M965 304C998 304 1022 330 1022 362C1022 394 998 420 965 420"
            stroke="#D8B06A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="962"
            cy="362"
            r="46"
            fill="#14243D"
            stroke={hoveredId === "globe" ? "#FFD485" : "#9EA7B8"}
            strokeWidth={hoveredId === "globe" ? "2.5" : "1.6"}
          />
          <path
            d="M934 345C942 338 952 344 954 354C956 364 946 376 936 374C929 372 928 352 934 345Z"
            fill="#5D8C6A"
          />
          <path
            d="M968 334C980 332 994 342 992 358C990 374 978 388 970 385C964 382 962 346 968 334Z"
            fill="#5D8C6A"
          />
          <circle cx="942" cy="364" r="2.8" fill="#FFD485" />
          <circle cx="974" cy="346" r="2.8" fill="#FFD485" />
          <circle cx="976" cy="368" r="2.8" fill="#FFD485" />
          <circle cx="988" cy="358" r="2.8" fill="#FFD485" />
          <path
            d="M942 364Q960 338 974 346T988 358"
            stroke="#FFD485"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
        </motion.g>

        {/* OBJECT: SPIRAL NOTEBOOK (Writing / Journey) */}
        <motion.g
          animate={hoveredId === "notebook" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          <g transform="rotate(-4 898 516)">
            <rect
              x="836"
              y="482"
              width="124"
              height="68"
              rx="4"
              fill="#F3ECDD"
              stroke={hoveredId === "notebook" ? "#FFD485" : "#3B2B22"}
              strokeWidth={hoveredId === "notebook" ? "2.6" : "1.8"}
            />
            <line x1="898" y1="482" x2="898" y2="550" stroke="#5A5F6D" strokeWidth="1.8" />
            {[490, 500, 510, 520, 530, 540].map((ry) => (
              <circle key={ry} cx="898" cy={ry} r="2" fill="#171A21" />
            ))}
            <line x1="848" y1="498" x2="885" y2="498" stroke="#5A5F6D" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="848" y1="509" x2="880" y2="509" stroke="#5A5F6D" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="848" y1="520" x2="874" y2="520" stroke="#8C4A32" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="910" y1="498" x2="946" y2="498" stroke="#5A5F6D" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="910" y1="509" x2="942" y2="509" stroke="#5A5F6D" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M918 538L956 494" stroke="#B85A3A" strokeWidth="4" strokeLinecap="round" />
            <path d="M914 542L919 537" stroke="#F5B857" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        </motion.g>
      </g>

      {/* ===================================================================
          PARALLAX LAYER 4: FOREGROUND CHAIR + BLACK BA5 HOODIE, MUG,
          MINI-TRIPOD ACTION CAM & ARCHITECT LAMP
      =================================================================== */}
      <g style={isMobileCrop ? undefined : { transform: pForeground, transition: "transform 0.14s ease-out" }}>
        {/* OBJECT: STICKY NOTE & STEAMING MUG (Contact) */}
        <motion.g
          animate={hoveredId === "mug" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          <g transform="rotate(5 1034 520)">
            <rect
              x="1010"
              y="498"
              width="50"
              height="44"
              rx="2"
              fill="#F3DC95"
              stroke={hoveredId === "mug" ? "#FFD485" : "#BFA04B"}
              strokeWidth="1.5"
            />
            <text
              x="1035"
              y="519"
              textAnchor="middle"
              fill="#171A21"
              fontSize="9.2"
              fontFamily="Georgia, serif"
              fontStyle="italic"
            >
              say hi
            </text>
            <line x1="1021" y1="528" x2="1049" y2="528" stroke="#9B4D31" strokeWidth="1.4" strokeLinecap="round" />
          </g>

          {/* Ceramic Mug (one of the two intentional terracotta highlights) */}
          <rect
            x="1068"
            y="466"
            width="40"
            height="48"
            rx="6.5"
            fill="#C96440"
            stroke={hoveredId === "mug" ? "#FFD485" : "#E5DEC9"}
            strokeWidth={hoveredId === "mug" ? "2.5" : "1.7"}
          />
          <ellipse cx="1088" cy="468" rx="18" ry="4.5" fill="#321D15" stroke="#E5DEC9" strokeWidth="1.3" />
          <path
            d="M1108 477H1115C1120 477 1123 481 1123 487C1123 493 1120 497 1115 497H1108"
            stroke="#E5DEC9"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Smooth multi-wisp rising steam */}
          <path
            d="M1081 456C1078 446 1085 439 1081 428"
            stroke="#F6EFE2"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="steam-wisp-1"
          />
          <path
            d="M1089 458C1092 447 1086 440 1090 429"
            stroke="#FFD485"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="steam-wisp-2"
          />
          <path
            d="M1096 455C1094 445 1100 438 1097 427"
            stroke="#F6EFE2"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="steam-wisp-3"
          />
        </motion.g>

        {/* OBJECT: SMALL ACTION CAMERA ON MINI TRIPOD AT RIGHT DESK EDGE -> TikTok */}
        <motion.g
          animate={hoveredId === "camera" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          {/* Splayed 3-leg mini desktop tripod */}
          <path
            d="M1145 466L1129 508M1145 466V510M1145 466L1161 508"
            stroke={hoveredId === "camera" ? "#FFD485" : "#7F8B9E"}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="1145" cy="465" r="4" fill="#2A3346" stroke="#AEB8CA" strokeWidth="1.2" />
          {/* Compact matte-black action camera body */}
          <rect
            x="1125"
            y="436"
            width="40"
            height="27"
            rx="5"
            fill="#141820"
            stroke={hoveredId === "camera" ? "#FFD485" : "#AEB8CA"}
            strokeWidth={hoveredId === "camera" ? "2.4" : "1.6"}
          />
          {/* Front screen square & coated wide-angle circular lens */}
          <rect x="1130" y="442" width="11" height="14" rx="1.5" fill="#1E2C45" />
          <circle cx="1152" cy="449.5" r="8" fill="#0B0E15" stroke="#6E82A3" strokeWidth="1.6" />
          <circle cx="1152" cy="449.5" r="4.2" fill="#172844" />
          <circle cx="1150.5" cy="448" r="1.4" fill="#8CC0F8" opacity="0.85" />
          {/* Tiny red/amber tally dot */}
          <circle cx="1132" cy="439.5" r="1.5" fill="#D96B43" />
        </motion.g>

        {/* OBJECT: BLACK HEAVYWEIGHT HOODIE ON CHAIR ("BA5" in stone/beige — NO orange outline!) */}
        <motion.g
          animate={hoveredId === "hoodie" && !prefersReducedMotion ? { y: -3 } : { y: 0 }}
        >
          {/* Dark ergonomic chair backrest */}
          <rect
            x="78"
            y="386"
            width="134"
            height="42"
            rx="14"
            fill="#141A26"
            stroke="#242E42"
            strokeWidth="2"
          />
          {/* Matte black heavyweight hoodie silhouette */}
          <path
            d="M96 404C112 392 178 392 194 404L224 468L196 484L186 454V606H104V454L94 484L66 468L96 404Z"
            fill="#0F1116"
            stroke={hoveredId === "hoodie" ? "#FFD485" : "#2D323E"}
            strokeWidth={hoveredId === "hoodie" ? "2.4" : "1.7"}
            strokeLinejoin="round"
          />
          {/* Subtle charcoal fabric fold lines */}
          <path d="M114 456L111 588M176 456L179 588" stroke="#1B1E26" strokeWidth="1.6" strokeLinecap="round" />
          {/* Heavyweight hood & tonal drawstrings */}
          <path
            d="M118 404C126 426 164 426 172 404"
            fill="#0A0C10"
            stroke="#363B48"
            strokeWidth="1.5"
          />
          <line x1="137" y1="422" x2="136" y2="454" stroke="#2D313C" strokeWidth="2" strokeLinecap="round" />
          <line x1="153" y1="422" x2="154" y2="451" stroke="#2D313C" strokeWidth="2" strokeLinecap="round" />
          {/* Small clean "BA5" wordmark printed in stone/beige (#D8CFC0) */}
          <text
            x="145"
            y="489"
            textAnchor="middle"
            fill="#D8CFC0"
            fontSize="12.5"
            fontWeight="bold"
            fontFamily="Georgia, serif"
            letterSpacing="2"
          >
            BA5
          </text>
        </motion.g>
      </g>

      {/* ===================================================================
          REAL LIGHT FALLOFF MASK OVERLAY:
          Objects outside the lamp cone sit in cool midnight-blue shadow;
          when lampOn === false, the whole unlit room sits in deep 11pm blue
          while glowing screens, city lights & moon shine through!
      =================================================================== */}
      <rect
        width="1200"
        height="660"
        fill={lampOn ? "#060C1C" : "#040814"}
        opacity={lampOn ? "0.52" : "0.74"}
        mask={`url(#${isMobileCrop ? "coolShadowMaskM" : "coolShadowMask"})`}
        style={{ pointerEvents: "none" }}
      />

      {/* Re-punch bright self-luminous screen & moon highlights when Lamp is OFF so they glow vividly in the dark! */}
      {!lampOn && (
        <g style={{ pointerEvents: "none" }}>
          {/* Moon & window highlights */}
          <circle cx="1028" cy="122" r="20" fill="#FFE6A8" opacity="0.55" />
          <circle cx="1019" cy="116" r="17.5" fill="#080F1F" />
          {/* Laptop screen self-glow */}
          <rect
            x="436"
            y="348"
            width="172"
            height="104"
            rx="4"
            fill="#4D79C7"
            opacity="0.22"
            filter={`url(#${isMobileCrop ? "glowBlurM" : "glowBlur"})`}
          />
          <text x="458" y="426" fill="#FFE09E" fontSize="10.2" fontFamily="monospace">
            {typedCmd}
          </text>
          {/* Tolu Pi glowing face in the dark */}
          <rect
            x="665"
            y="443"
            width="58"
            height="35"
            rx="6"
            fill="#FFD485"
            opacity="0.16"
            filter={`url(#${isMobileCrop ? "glowBlurM" : "glowBlur"})`}
          />
          <circle cx="682" cy="458" r="2.5" fill="#FFE6A8" />
          <circle cx="706" cy="458" r="2.5" fill="#FFE6A8" />
          <path d="M689 466C692 469 696 469 699 466" stroke="#FFE6A8" strokeWidth="2" strokeLinecap="round" />
          {/* Phone screen self-glow */}
          <rect x="770" y="415" width="32" height="17" rx="3" fill="#F5B857" opacity="0.7" />
          {/* ZimaBoard blue status strip */}
          <rect x="270" y="455" width="42" height="4.5" rx="2" fill="#5BA4E5" opacity="0.85" />
        </g>
      )}

      {/* ===================================================================
          VOLUMETRIC TUNGSTEN LAMP CONE + FLOATING DUST PARTICLES
      =================================================================== */}
      {lampOn && (
        <g style={{ pointerEvents: "none" }}>
          {/* Wide blurred outer haze */}
          <motion.path
            initial={false}
            animate={{ d: outerBeamPath }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 170, damping: 24 }
            }
            fill={`url(#${isMobileCrop ? "lampHazeM" : "lampHazeGrad"})`}
            filter={`url(#${isMobileCrop ? "beamBlurM" : "beamBlur"})`}
            style={{ mixBlendMode: "screen" }}
          />
          {/* Inner warm tungsten volumetric core */}
          <motion.path
            initial={false}
            animate={{ d: beamPath }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 170, damping: 24 }
            }
            fill={`url(#${isMobileCrop ? "lampCoreM" : "lampCoreGrad"})`}
            filter={`url(#${isMobileCrop ? "beamBlurM" : "beamBlur"})`}
            style={{ mixBlendMode: "screen" }}
          />

          {/* ~32 Floating dust motes drifting slowly exclusively inside the active light beam */}
          {!isMobileCrop && (
            <g clipPath="url(#activeLampConeClip)">
              {DUST_PARTICLES.map((m) => (
                <circle
                  key={m.id}
                  cx={m.cx}
                  cy={m.cy}
                  r={m.r}
                  fill="#FFE6AE"
                  className="dust-mote"
                  style={
                    {
                      "--dust-dur": m.dur,
                      "--dust-delay": m.delay,
                    } as React.CSSProperties
                  }
                />
              ))}
            </g>
          )}
        </g>
      )}

      {/* ===================================================================
          ARTICULATED ARCHITECT DESK LAMP (Drawn above beam so shade stays crisp!)
      =================================================================== */}
      <g style={isMobileCrop ? undefined : { transform: pForeground, transition: "transform 0.14s ease-out" }}>
        <rect x="224" y="443" width="22" height="20" rx="3" fill="#232B3D" stroke="#9EA7B8" strokeWidth="1.5" />
        <line x1="233" y1="443" x2="196" y2="276" stroke="#AEB8CA" strokeWidth="4.8" strokeLinecap="round" />
        <line x1="239" y1="443" x2="204" y2="279" stroke="#6E788C" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="199" cy="277" r="6.5" fill="#2A3346" stroke="#DCE2EE" strokeWidth="1.6" />
        <line x1="199" y1="277" x2="246" y2="156" stroke="#AEB8CA" strokeWidth="4.8" strokeLinecap="round" />
        <circle cx="246" cy="156" r="6" fill="#2A3346" stroke="#DCE2EE" strokeWidth="1.6" />

        {/* Pivoting terracotta lamp dome & tungsten bulb */}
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
            <circle cx="270" cy="172" r="15" fill="#FFE3A3" opacity="0.96" />
          )}
          <path
            d="M232 148C248 134 280 142 294 166L246 188C232 172 226 156 232 148Z"
            fill={lampOn ? "#D96B43" : "#5A3327"}
            stroke="#E5DEC9"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Tiny pull-switch nub on top of lamp dome */}
          <rect x="249" y="135" width="6" height="8" rx="2" fill="#DCE2EE" />
        </motion.g>
      </g>

      {/* Gentle cinematic dark vignette across frame corners */}
      <rect width="1200" height="660" fill="url(#roomVignette)" style={{ pointerEvents: "none" }} />
    </svg>
  );

  return (
    <section
      id="desk"
      aria-label="Adrian's desk, after hours — interactive workspace"
      className="relative w-full pt-4 pb-10 sm:pt-6 sm:pb-14"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Quiet Intro Header above the Desk */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] sm:text-xs text-amber tracking-wide flex items-center gap-2">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  lampOn ? "bg-amber shadow-[0_0_8px_#F5B857]" : "bg-sky-400"
                }`}
              />
              <span>11:14 pm · {lampOn ? "desk lamp on" : "night mode (screens only)"}</span>
            </p>
            <h1 className="font-serif text-[2.25rem] leading-[1.06] sm:text-5xl lg:text-6xl text-cream tracking-tight mt-1">
              Adrian&apos;s desk, <span className="italic text-amber">after hours.</span>
            </h1>
          </div>

          <p className="hidden md:block text-xs sm:text-sm text-creamMuted font-mono max-w-sm">
            hover or tab to aim the tungsten lamp — click the lamp to toggle lights, or click any object to jump in.
          </p>
          <p className="md:hidden text-xs text-creamMuted font-mono">
            tap the lamp to toggle night mode, or tap any item below.
          </p>
        </div>

        {/* =================================================================
            DESKTOP & TABLET CINEMATIC NIGHT SCENE (md and up)
        ================================================================= */}
        <div className="hidden md:block">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeaveScene}
            className="relative rounded-2xl border border-nightBorder bg-[#0A0F1C] shadow-2xl overflow-hidden"
          >
            {/* Top subtle toolbar inside scene frame */}
            <div className="absolute top-3 left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
              <span className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1 rounded-full bg-night/80 border border-nightBorder/80 font-mono text-[11px] text-creamMuted backdrop-blur-sm">
                <span className="text-amber">{PORTFOLIO.meta.terminalPrompt}</span>
                <span>explore --interactive</span>
                <span className="terminal-cursor" aria-hidden="true" />
              </span>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-pressed={soundEnabled}
                  aria-label={soundEnabled ? "Mute lamp switch click sound" : "Enable lamp switch click sound"}
                  title={soundEnabled ? "Switch click sound: ON" : "Switch click sound: muted"}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-night/85 hover:bg-nightCard border border-nightBorder text-[11px] font-mono text-creamMuted hover:text-cream transition-colors"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-amber" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-creamMuted/70" />
                  )}
                  <span className="hidden lg:inline">{soundEnabled ? "sfx on" : "muted"}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleLamp}
                  aria-pressed={lampOn}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-night/85 hover:bg-nightCard border border-nightBorder text-xs font-mono text-cream transition-colors"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      lampOn ? "bg-amber shadow-[0_0_8px_#F5B857]" : "bg-sky-400/70"
                    }`}
                  />
                  <span>{lampOn ? "lamp: on (click to switch)" : "lamp: off (screens only)"}</span>
                </button>
              </div>
            </div>

            {/* Motion Camera Wrapper for smooth zoom-in transition on click */}
            <motion.div
              animate={
                zoomTarget && !prefersReducedMotion
                  ? { scale: 1.05 }
                  : { scale: 1 }
              }
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: zoomOriginObj
                  ? `${zoomOriginObj.left} ${zoomOriginObj.top}`
                  : "50% 55%",
              }}
              className="relative w-full aspect-[1200/660] select-none"
            >
              {renderDeskIllustrationSvg(false)}

              {/* CLICKABLE ARCHITECT LAMP HEAD SWITCH RIGHT ON THE ILLUSTRATION */}
              <button
                type="button"
                onClick={toggleLamp}
                aria-pressed={lampOn}
                aria-label={lampOn ? "Turn desk lamp off" : "Turn desk lamp on"}
                style={{ left: "18%", top: "19.5%", width: "7.8%", height: "11%" }}
                className="group absolute z-20 rounded-full cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
              >
                <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md bg-night/95 border border-amber/70 font-mono text-[10px] text-amber opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  {lampOn ? "click to turn off" : "click to turn on"}
                </span>
              </button>

              {/* REAL ACCESSIBLE BUTTON HITBOXES & FLOATING CALLOUT LABELS FOR ALL DESK OBJECTS */}
              {PORTFOLIO.deskObjects.map((obj) => {
                const box = OBJECT_HITBOXES[obj.id];
                const isActive = hoveredId === obj.id;

                return (
                  <button
                    key={obj.id}
                    type="button"
                    aria-label={`${obj.objectName} — ${obj.destinationLabel}`}
                    onMouseEnter={() => setHoveredId(obj.id)}
                    onMouseLeave={() =>
                      setHoveredId((prev) => (prev === obj.id ? null : prev))
                    }
                    onFocus={() => setHoveredId(obj.id)}
                    onBlur={() =>
                      setHoveredId((prev) => (prev === obj.id ? null : prev))
                    }
                    onClick={() => handleTriggerObject(obj)}
                    style={{
                      left: box.left,
                      top: box.top,
                      width: box.width,
                      height: box.height,
                    }}
                    className="group absolute z-20 rounded-xl cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:bg-amber/10 transition-colors"
                  >
                    <span
                      className={`pointer-events-none absolute ${
                        obj.id === "pi" ? "-top-[4.25rem]" : "-top-11"
                      } ${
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
                        ({obj.objectName}) {obj.externalHref ? "↗" : "→"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </motion.div>

            {/* Bottom Live Terminal Caption Bar + Synced Highlight Chips */}
            <div className="px-5 py-3 bg-[#080C16] border-t border-nightBorder flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-creamMuted truncate">
                <span className="text-amber shrink-0">&gt;</span>
                <span aria-live="polite" className="truncate text-cream">
                  {activeObj
                    ? activeObj.whisper
                    : "11pm desk ready — hover any item to aim the lamp, or click the lamp shade to switch lights off"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {chipBarObjects.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onMouseEnter={() => setHoveredId(obj.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(obj.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => handleTriggerObject(obj)}
                    className={`px-2 py-0.5 rounded text-[11px] transition-colors border ${
                      hoveredId === obj.id
                        ? "bg-amber text-night border-amber font-medium shadow-[0_0_12px_rgba(245,184,87,0.35)]"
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
            MOBILE (< md): ATMOSPHERIC STATIC CROP OF ILLUSTRATED DESK + OBJECT LIST
        ================================================================= */}
        <div className="md:hidden space-y-3">
          {/* Static crop of the illustrated 11pm desk scene so the late-night vibe lands immediately on mobile */}
          <div className="relative rounded-xl border border-nightBorder bg-[#0A0F1C] overflow-hidden shadow-xl">
            <div className="w-full aspect-[16/10]">
              {renderDeskIllustrationSvg(true)}
            </div>
            <div className="px-3.5 py-2 bg-[#080C16] border-t border-nightBorder flex items-center justify-between gap-2 font-mono text-[11px]">
              <span className="text-creamMuted truncate">
                <span className="text-amber">{PORTFOLIO.meta.terminalPrompt}</span>{" "}
                {lampOn ? "lamp warm" : "night mode"}
              </span>
              <button
                type="button"
                onClick={toggleLamp}
                aria-pressed={lampOn}
                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-nightSurface border border-nightBorder text-cream"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    lampOn ? "bg-amber" : "bg-sky-400"
                  }`}
                />
                <span>{lampOn ? "lamp: on" : "lamp: off"}</span>
              </button>
            </div>
          </div>

          {/* Tappable Illustrated Object Stack */}
          <div className="grid grid-cols-1 gap-2">
            {PORTFOLIO.deskObjects.map((obj) => (
              <button
                key={obj.id}
                type="button"
                onClick={() => handleTriggerObject(obj)}
                className="w-full text-left rounded-xl border border-nightBorder bg-nightSurface hover:border-amber active:bg-nightCard p-3 flex items-center gap-3 transition-colors"
              >
                <div className="p-1.5 rounded-lg bg-night border border-nightBorder/80">
                  <MobileObjectThumbnail id={obj.id} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-lg text-cream leading-tight truncate">
                      {obj.destinationLabel}
                    </span>
                    <span className="font-mono text-[11px] text-amber shrink-0">
                      {obj.externalHref ? "watch ↗" : "open →"}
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
