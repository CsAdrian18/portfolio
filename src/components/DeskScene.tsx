"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  Suspense,
} from "react";
import { useReducedMotion } from "framer-motion";
import { PORTFOLIO, DeskObjectId, DeskObjectItem } from "@/content/portfolio";
import { GLOBE_COUNTER_LABEL } from "@/data/places";
import { Volume2, VolumeX } from "lucide-react";
import { preloadPaintedGlobe3D } from "./preloadGlobe";
import PlacesListView from "./PlacesListView";

const LazyPaintedGlobe3D = React.lazy(() => preloadPaintedGlobe3D());

interface DeskSceneProps {
  onSelectObject: (
    targetSection: string,
    spotlightProjectId?: string
  ) => void;
}

export type DeskTimeMode = "night" | "day";
type GlobeZoomState = "closed" | "zooming" | "open" | "closing";

interface HotspotBox {
  left: string;
  top: string;
  width: string;
  height: string;
  centerX: number;
  centerY: number;
  tooltipAlign?: "left" | "center" | "right";
}

/** Exact center and diameter of the painted desk globe sphere in the 16:9 composition */
const PAINTED_GLOBE_ORIGIN_X = 75.65;
const PAINTED_GLOBE_ORIGIN_Y = 61.2;
const PAINTED_GLOBE_ZOOM_SCALE = 4.25;
const PAINTED_GLOBE_SCALED_WIDTH_PCT = 7.85 * PAINTED_GLOBE_ZOOM_SCALE; // 33.36%

/** Calibrated percentage coordinates matching the 16:9 tech x nature gouache renders */
export const OBJECT_HOTSPOTS: Record<DeskObjectId, HotspotBox> = {
  hoodie: {
    left: "1.5%",
    top: "53%",
    width: "23.5%",
    height: "45%",
    centerX: 13.5,
    centerY: 73,
    tooltipAlign: "left",
  },
  server: {
    left: "26.6%",
    top: "58.2%",
    width: "10.8%",
    height: "11.2%",
    centerX: 32,
    centerY: 63.8,
    tooltipAlign: "center",
  },
  pi: {
    left: "39.8%",
    top: "59.8%",
    width: "7.5%",
    height: "9.8%",
    centerX: 43.4,
    centerY: 64.8,
    tooltipAlign: "center",
  },
  laptop: {
    left: "52.2%",
    top: "41.5%",
    width: "16.8%",
    height: "20%",
    centerX: 60.5,
    centerY: 51.5,
    tooltipAlign: "center",
  },
  phone: {
    left: "61.4%",
    top: "61.8%",
    width: "5.6%",
    height: "14.4%",
    centerX: 64.2,
    centerY: 69,
    tooltipAlign: "center",
  },
  notebook: {
    left: "50%",
    top: "76.4%",
    width: "17.6%",
    height: "10%",
    centerX: 58.8,
    centerY: 81,
    tooltipAlign: "center",
  },
  globe: {
    left: "71.6%",
    top: "53.2%",
    width: "8%",
    height: "18.8%",
    centerX: PAINTED_GLOBE_ORIGIN_X,
    centerY: PAINTED_GLOBE_ORIGIN_Y,
    tooltipAlign: "center",
  },
  mug: {
    left: "72.2%",
    top: "72.4%",
    width: "7.1%",
    height: "12.4%",
    centerX: 75.6,
    centerY: 78.6,
    tooltipAlign: "right",
  },
  camera: {
    left: "79.7%",
    top: "59.6%",
    width: "5.8%",
    height: "19.2%",
    centerX: 82.6,
    centerY: 67.5,
    tooltipAlign: "right",
  },
};

/** Subtle rain streaks canvas strictly clipped to the night window glass panes */
function WindowRainCanvas({ disabled }: { disabled: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const w = 260;
    const h = 360;
    canvas.width = w;
    canvas.height = h;

    const drops = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 37) % w,
      y: (i * 53) % h,
      len: 14 + (i % 4) * 5,
      speed: 1.4 + (i % 3) * 0.45,
      alpha: 0.08 + (i % 3) * 0.04,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";

      for (const d of drops) {
        ctx.strokeStyle = `rgba(198, 218, 248, ${d.alpha})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
        ctx.stroke();

        d.y += d.speed;
        d.x -= d.speed * 0.22;
        if (d.y > h) {
          d.y = -d.len;
          d.x = Math.random() * (w + 30);
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        left: "78.3%",
        top: "0%",
        width: "21.7%",
        height: "58.2%",
        clipPath:
          "polygon(0% 0%, 100% 0%, 100% 41%, 0% 41%, 0% 49%, 100% 49%, 100% 73%, 48% 73%, 48% 98%, 0% 96%)",
      }}
      className="pointer-events-none absolute z-10 overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

export default function DeskScene({ onSelectObject }: DeskSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredId, setHoveredId] = useState<DeskObjectId | null>(null);
  const [timeMode, setTimeMode] = useState<DeskTimeMode>("night");
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [typedCmd, setTypedCmd] = useState<string>("$ build --after-5");
  const [toluBlink, setToluBlink] = useState<boolean>(false);

  // Phase 4 — 3D Globe Zoom State
  const [globeZoomState, setGlobeZoomState] =
    useState<GlobeZoomState>("closed");
  const [isMidZoomSnapshot, setIsMidZoomSnapshot] = useState<boolean>(false);
  const [globeCrossfadeIn, setGlobeCrossfadeIn] = useState<boolean>(false);
  const [activeStopIdx, setActiveStopIdx] = useState<number>(0);
  const [globeViewMode, setGlobeViewMode] = useState<"globe" | "list">("globe");
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const globeHotspotRef = useRef<HTMLButtonElement | null>(null);
  const zoomTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fullCmd = "$ build --after-5";
  const isNight = timeMode === "night";
  const isLampLit = isNight && lampOn;
  const stops = PORTFOLIO.journey.stops;
  const activeStop = stops[activeStopIdx] ?? stops[0];

  useEffect(() => {
    const checkViewport = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    checkViewport();
    if (new URLSearchParams(window.location.search).get("globe") === "mid") {
      preloadPaintedGlobe3D();
      setIsMidZoomSnapshot(true);
      setGlobeCrossfadeIn(true);
      setGlobeZoomState("zooming");
    }
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    return () => {
      if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
    };
  }, []);

  // Typewriter effect on the curved monitor terminal screen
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

  // Occasional subtle blink on Tolu's mini pixel-face screen
  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = setInterval(() => {
      setToluBlink(true);
      setTimeout(() => setToluBlink(false), 150);
    }, 4400);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  // Optional muted-by-default switch click sound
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
        osc.frequency.setValueAtTime(turningOn ? 1200 : 840, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
          turningOn ? 410 : 250,
          ctx.currentTime + 0.028
        );
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.032);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.035);
      } catch {
        // Ignore audio restrictions cleanly
      }
    },
    [soundEnabled]
  );

  const toggleLamp = () => {
    if (timeMode === "day") {
      setTimeMode("night");
      setLampOn(true);
      playLampClick(true);
      return;
    }
    setLampOn((prev) => {
      const next = !prev;
      playLampClick(next);
      return next;
    });
  };

  const openGlobeZoom = useCallback(() => {
    preloadPaintedGlobe3D();
    setHoveredId(null);
    setGlobeViewMode("globe");
    if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);

    if (prefersReducedMotion) {
      setGlobeCrossfadeIn(true);
      setGlobeZoomState("open");
      return;
    }

    setGlobeCrossfadeIn(false);
    setGlobeZoomState("zooming");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setGlobeCrossfadeIn(true);
      });
    });

    zoomTimerRef.current = setTimeout(() => {
      setGlobeZoomState("open");
    }, 600);
  }, [prefersReducedMotion]);

  const closeGlobeZoom = useCallback(() => {
    if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);

    if (prefersReducedMotion) {
      setGlobeCrossfadeIn(false);
      setGlobeZoomState("closed");
      requestAnimationFrame(() => globeHotspotRef.current?.focus());
      return;
    }

    setGlobeViewMode("globe");
    setGlobeCrossfadeIn(false);
    setGlobeZoomState("closing");

    zoomTimerRef.current = setTimeout(() => {
      setGlobeZoomState("closed");
      globeHotspotRef.current?.focus();
    }, 600);
  }, [prefersReducedMotion]);

  // Esc key reverses the 3D globe zoom back to the desk
  useEffect(() => {
    if (globeZoomState === "closed" || globeZoomState === "closing") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeGlobeZoom();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [globeZoomState, closeGlobeZoom]);

  const activeObj: DeskObjectItem | undefined = PORTFOLIO.deskObjects.find(
    (o) => o.id === hoveredId
  );
  const activeHotspot = hoveredId ? OBJECT_HOTSPOTS[hoveredId] : null;
  const aimX = activeHotspot ? activeHotspot.centerX : 46;
  const aimY = activeHotspot ? activeHotspot.centerY : 64;

  const handleHoverOrFocusObject = (id: DeskObjectId) => {
    setHoveredId(id);
    if (id === "globe") {
      preloadPaintedGlobe3D();
    }
  };

  const handleTriggerObject = (obj: DeskObjectItem) => {
    if (obj.id === "globe") {
      // Scroll desk stage cleanly into view on mobile if user tapped the list item below
      const deskStage = document.getElementById("desk-stage");
      if (deskStage && isMobileViewport) {
        deskStage.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
      openGlobeZoom();
      return;
    }
    if (obj.externalHref) {
      window.open(obj.externalHref, "_blank", "noopener,noreferrer");
      return;
    }
    if (!obj.targetSection) return;
    onSelectObject(obj.targetSection, obj.spotlightProjectId);
  };

  const laptopObj = PORTFOLIO.deskObjects.find((o) => o.id === "laptop");
  const mugObj = PORTFOLIO.deskObjects.find((o) => o.id === "mug");

  const chipBarObjects = PORTFOLIO.deskObjects.filter(
    (o) => o.showInChipBar !== false
  );

  const isZoomActive = globeZoomState !== "closed";
  const isPaintingScaled =
    globeZoomState === "zooming" || globeZoomState === "open";
  const activePaintScale = isMidZoomSnapshot
    ? 2.75
    : isPaintingScaled
    ? PAINTED_GLOBE_ZOOM_SCALE
    : 1;
  const isGlobeExpanded = globeZoomState === "open";

  // Dynamic position & size of the 3D globe container from exact painted desk spot -> full view
  const globeBoxStyle: React.CSSProperties =
    isGlobeExpanded && isMobileViewport
      ? {
          left: "50%",
          top: "264px",
          width: "212px",
          transform: "translate(-50%, -50%)",
          opacity: globeViewMode === "list" ? 0 : 1,
          pointerEvents: globeViewMode === "list" ? "none" : "auto",
        }
      : isGlobeExpanded
      ? {
          left: "27%",
          top: "54%",
          width: "41%",
          transform: "translate(-50%, -50%)",
          opacity: globeViewMode === "list" ? 0 : 1,
          pointerEvents: globeViewMode === "list" ? "none" : "auto",
        }
      : isMidZoomSnapshot
      ? {
          left: `${PAINTED_GLOBE_ORIGIN_X}%`,
          top: `${PAINTED_GLOBE_ORIGIN_Y}%`,
          width: `${7.85 * 2.75}%`,
          transform: "translate(-50%, -50%)",
          opacity: 0.78,
          pointerEvents: "none",
        }
      : {
          left: `${PAINTED_GLOBE_ORIGIN_X}%`,
          top: `${PAINTED_GLOBE_ORIGIN_Y}%`,
          width: `${PAINTED_GLOBE_SCALED_WIDTH_PCT}%`,
          transform: "translate(-50%, -50%)",
          opacity: globeCrossfadeIn ? 1 : 0,
          pointerEvents: "none",
        };

  return (
    <section
      id="desk"
      aria-label="Adrian's desk, after hours — interactive workspace"
      className="relative w-full pt-5 pb-10 sm:pt-7 sm:pb-14"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Clean Single-Style Editorial Headline + Time-of-Day & Lamp Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl text-cream tracking-tight">
              {PORTFOLIO.meta.deskTitle}
            </h1>
            <p className="text-xs sm:text-sm text-creamMuted mt-1">
              Click the lamp to toggle lights, switch between After 5 and 9–5,
              or select any item on the desk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled
                  ? "Mute lamp switch click sound"
                  : "Enable lamp switch click sound"
              }
              className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] px-2.5 py-1.5 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-xs text-creamMuted hover:text-cream transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-amber" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-creamMuted/75" />
              )}
            </button>

            {/* After 5 / 9–5 Lighting Mode Switch */}
            <div
              role="group"
              aria-label="Time of day lighting"
              className="inline-flex items-center p-0.5 rounded-lg bg-nightSurface border border-nightBorder text-xs"
            >
              <button
                type="button"
                onClick={() => setTimeMode("night")}
                aria-pressed={isNight}
                className={`min-h-[32px] px-3 py-1 rounded-md font-medium transition-colors ${
                  isNight
                    ? "bg-amber text-night"
                    : "text-creamMuted hover:text-cream"
                }`}
              >
                After 5
              </button>
              <button
                type="button"
                onClick={() => setTimeMode("day")}
                aria-pressed={!isNight}
                className={`min-h-[32px] px-3 py-1 rounded-md font-medium transition-colors ${
                  !isNight
                    ? "bg-amber text-night"
                    : "text-creamMuted hover:text-cream"
                }`}
              >
                9–5
              </button>
            </div>

            <button
              type="button"
              onClick={toggleLamp}
              aria-pressed={isLampLit}
              className="inline-flex items-center gap-2 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-xs font-medium text-cream transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLampLit
                    ? "bg-amber shadow-[0_0_8px_#E8A951]"
                    : timeMode === "day"
                    ? "bg-amberBright/60"
                    : "bg-sky-400/70"
                }`}
              />
              <span>{isLampLit ? "Lamp on" : "Lamp off"}</span>
            </button>
          </div>
        </div>

        {/* =================================================================
            PAINTED GOUACHE SCENE + 3D GLOBE ZOOM STAGE (Desktop & Mobile)
        ================================================================= */}
        <div
          id="desk-stage"
          className="relative rounded-2xl border border-nightBorder bg-[#0A0F1A] shadow-2xl overflow-hidden"
        >
          {/* 16:9 Stage (expands vertically on mobile only when 3D globe zoom is fully open) */}
          <div
            className={`relative w-full select-none bg-[#0B101B] overflow-hidden ${
              isGlobeExpanded
                ? "min-h-[710px] md:min-h-0 md:aspect-video"
                : "aspect-video"
            }`}
          >
            {/* PAINTED DESK LAYER (Scales smoothly toward the painted desk globe over ~600ms) */}
            <div
              aria-hidden={isZoomActive}
              style={{
                transformOrigin: `${PAINTED_GLOBE_ORIGIN_X}% ${PAINTED_GLOBE_ORIGIN_Y}%`,
                transform: `scale(${activePaintScale})`,
                transition: prefersReducedMotion
                  ? "none"
                  : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`absolute inset-0 ${
                isZoomActive ? "pointer-events-none" : ""
              }`}
            >
              {/* RENDER 1 — NIGHT LAMP ON (Priority eager LCP image, responsive AVIF / WebP / PNG) */}
              <picture>
                <source
                  type="image/avif"
                  srcSet="/scene/desk-night-on-1200.avif 1200w, /scene/desk-night-on-1800.avif 1800w, /scene/desk-night-on-2400.avif 2400w"
                  sizes="(max-width: 1200px) 100vw, 1152px"
                />
                <source
                  type="image/webp"
                  srcSet="/scene/desk-night-on-1200.webp 1200w, /scene/desk-night-on-1800.webp 1800w, /scene/desk-night-on-2400.webp 2400w"
                  sizes="(max-width: 1200px) 100vw, 1152px"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/scene/desk-night-on.png"
                  alt="Painted gouache illustration of Adrian's tech and nature desk studio after 5pm illuminated by a warm tungsten desk lamp"
                  width={2400}
                  height={1350}
                  fetchPriority="high"
                  decoding="sync"
                  loading="eager"
                  className="w-full h-full object-cover block"
                />
              </picture>

              {/* RENDER 2 — NIGHT LAMP OFF (Pixel-aligned, stacked above Render 1, 400ms crossfade) */}
              <picture
                aria-hidden={!(isNight && !lampOn)}
                className={`pointer-events-none absolute inset-0 ${
                  prefersReducedMotion
                    ? ""
                    : "transition-opacity duration-[400ms] ease-in-out"
                } ${isNight && !lampOn ? "opacity-100" : "opacity-0"}`}
              >
                <source
                  type="image/avif"
                  srcSet="/scene/desk-night-off-1200.avif 1200w, /scene/desk-night-off-1800.avif 1800w, /scene/desk-night-off-2400.avif 2400w"
                  sizes="(max-width: 1200px) 100vw, 1152px"
                />
                <source
                  type="image/webp"
                  srcSet="/scene/desk-night-off-1200.webp 1200w, /scene/desk-night-off-1800.webp 1800w, /scene/desk-night-off-2400.webp 2400w"
                  sizes="(max-width: 1200px) 100vw, 1152px"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/scene/desk-night-off.png"
                  alt=""
                  width={2400}
                  height={1350}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover block"
                />
              </picture>

              {/* RENDER 3 — 9–5 DAYLIGHT (Pixel-aligned, dappled leaf shadows across desk & brick wall) */}
              <picture
                aria-hidden={isNight}
                className={`pointer-events-none absolute inset-0 ${
                  prefersReducedMotion
                    ? ""
                    : "transition-opacity duration-[400ms] ease-in-out"
                } ${!isNight ? "opacity-100" : "opacity-0"}`}
              >
                <source
                  type="image/avif"
                  srcSet="/scene/desk-day-1200.avif 1200w, /scene/desk-day-1800.avif 1800w, /scene/desk-day-2400.avif 2400w"
                  sizes="(max-width: 1200px) 100vw, 1152px"
                />
                <source
                  type="image/webp"
                  srcSet="/scene/desk-day-1200.webp 1200w, /scene/desk-day-1800.webp 1800w, /scene/desk-day-2400.webp 2400w"
                  sizes="(max-width: 1200px) 100vw, 1152px"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/scene/desk-day.png"
                  alt=""
                  width={2400}
                  height={1350}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover block"
                />
              </picture>

              {/* SOFT RADIAL LAMP-AIM LIGHT MASK */}
              {isLampLit && !isZoomActive && (
                <div
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle 220px at ${aimX}% ${aimY}%, rgba(232, 169, 81, ${
                      hoveredId ? 0.55 : 0.18
                    }), rgba(232, 169, 81, 0.12) 48%, transparent 76%)`,
                    mixBlendMode: "soft-light",
                    transition: prefersReducedMotion
                      ? "none"
                      : "background 220ms ease-out",
                  }}
                  className="pointer-events-none absolute inset-0 z-10"
                />
              )}

              {/* LIVE OVERLAY 1: CURVED MONITOR SCREEN TYPED TERMINAL ("$ build --after-5") */}
              <div
                aria-hidden="true"
                style={{
                  left: "53.2%",
                  top: "43.2%",
                  width: "14.6%",
                  height: "17.6%",
                  transform:
                    "perspective(800px) rotateY(-8deg) rotateX(3deg) rotateZ(2.2deg) skewX(-1.6deg)",
                  transformOrigin: "center center",
                }}
                className={`pointer-events-none absolute z-10 overflow-hidden p-1 sm:p-1.5 lg:p-2.5 flex flex-col justify-end sm:justify-between transition-opacity duration-300 ${
                  isNight ? "opacity-95" : "opacity-75"
                }`}
              >
                <div className="hidden sm:flex items-center gap-1 opacity-45">
                  <span className="w-1.5 h-1.5 rounded-full bg-creamMuted/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-creamMuted/60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-creamMuted/60" />
                </div>
                <div className="whitespace-nowrap font-mono text-[4px] sm:text-[6.5px] md:text-[7.5px] lg:text-[10.5px] leading-none text-amberBright/95 tracking-tight">
                  <span>{typedCmd}</span>
                  <span className="terminal-cursor" />
                </div>
              </div>

              {/* LIVE OVERLAY 2: TOLU'S BLINKING FACE */}
              {toluBlink && (
                <div
                  aria-hidden="true"
                  style={{
                    left: "41.85%",
                    top: "62.35%",
                    width: "1.95%",
                    height: "0.95%",
                    transform: "rotate(4deg)",
                  }}
                  className="pointer-events-none absolute z-10 bg-[#8CC7D8] rounded-xs opacity-95"
                />
              )}

              {/* LIVE OVERLAY 3: SUBTLE RISING MUG STEAM */}
              {!prefersReducedMotion && (
                <svg
                  viewBox="0 0 40 48"
                  fill="none"
                  aria-hidden="true"
                  style={{
                    left: "72.6%",
                    top: "64.2%",
                    width: "4.5%",
                    height: "9.2%",
                  }}
                  className="pointer-events-none absolute z-10"
                >
                  <path
                    d="M14 42C11 31 18 23 14 11"
                    stroke="#F4EDE0"
                    strokeOpacity="0.34"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    className="steam-wisp-1"
                  />
                  <path
                    d="M25 44C28 32 21 24 26 12"
                    stroke="#F4EDE0"
                    strokeOpacity="0.26"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className="steam-wisp-2"
                  />
                </svg>
              )}

              {/* LIVE OVERLAY 4: WINDOW-ONLY RAIN STREAKS CANVAS (Night Only) */}
              <WindowRainCanvas
                disabled={prefersReducedMotion || !isNight || isZoomActive}
              />

              {/* CLICKABLE LAMP HEAD HOTSPOT */}
              <button
                type="button"
                onClick={toggleLamp}
                aria-pressed={isLampLit}
                aria-label={
                  isLampLit ? "Turn desk lamp off" : "Turn desk lamp on"
                }
                style={{
                  left: "28%",
                  top: "22.5%",
                  width: "9.2%",
                  height: "17.5%",
                }}
                className="group absolute z-20 min-w-[44px] min-h-[44px] rounded-full cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
              >
                <span className="pointer-events-none hidden sm:block absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md bg-night/90 border border-nightBorder text-[11px] text-cream opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  {isLampLit ? "Turn lamp off" : "Turn lamp on"}
                </span>
              </button>

              {/* SECONDARY CLICK TARGETS: Mechanical Keyboard -> Projects & Sticky Note -> Contact */}
              {laptopObj && (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onMouseEnter={() => setHoveredId("laptop")}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === "laptop" ? null : prev))
                  }
                  onClick={() => handleTriggerObject(laptopObj)}
                  style={{
                    left: "33.4%",
                    top: "69.8%",
                    width: "19.2%",
                    height: "11.6%",
                  }}
                  className="absolute z-20 cursor-pointer bg-transparent rounded-xl"
                />
              )}
              {mugObj && (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onMouseEnter={() => setHoveredId("mug")}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === "mug" ? null : prev))
                  }
                  onClick={() => handleTriggerObject(mugObj)}
                  style={{
                    left: "76.3%",
                    top: "83.4%",
                    width: "7.2%",
                    height: "6.6%",
                  }}
                  className="absolute z-20 cursor-pointer bg-transparent rounded-lg"
                />
              )}

              {/* INVISIBLE OBJECT HOTSPOTS (>= 44px tap targets, soft warm glow + clean tooltip) */}
              {PORTFOLIO.deskObjects.map((obj) => {
                const box = OBJECT_HOTSPOTS[obj.id];
                const isActive = hoveredId === obj.id;

                return (
                  <button
                    key={obj.id}
                    ref={obj.id === "globe" ? globeHotspotRef : undefined}
                    type="button"
                    aria-label={`${obj.destinationLabel} (${obj.objectName})`}
                    onMouseEnter={() => handleHoverOrFocusObject(obj.id)}
                    onMouseLeave={() =>
                      setHoveredId((prev) => (prev === obj.id ? null : prev))
                    }
                    onFocus={() => handleHoverOrFocusObject(obj.id)}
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
                    className="group absolute z-20 min-w-[44px] min-h-[44px] rounded-xl cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-amber transition-all"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-2 rounded-full transition-opacity duration-200 ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                      style={{
                        background:
                          "radial-gradient(circle, rgba(232,169,81,0.28) 0%, rgba(232,169,81,0.08) 55%, transparent 75%)",
                      }}
                    />

                    <span
                      className={`pointer-events-none hidden sm:flex absolute -top-9 ${
                        box.tooltipAlign === "left"
                          ? "left-2"
                          : box.tooltipAlign === "right"
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2"
                      } whitespace-nowrap px-3 py-1 rounded-md bg-night/95 border border-amber/65 text-cream shadow-lampGlow transition-all duration-150 items-center gap-1.5 ${
                        isActive
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-1"
                      }`}
                    >
                      <span className="font-serif text-base text-cream leading-none">
                        {obj.destinationLabel}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ===============================================================
                PHASE 4 — 3D GLOBE CROSSFADE & FULL-VIEW OVERLAY
            =============================================================== */}
            {isZoomActive && (
              <div
                role="dialog"
                aria-modal="false"
                aria-label="Person of the world — interactive 3D globe"
                className="absolute inset-0 z-30"
              >
                {/* Studio Backdrop Scrim (partially transparent during mid-zoom so painting->3D crossfade is visible) */}
                <div
                  aria-hidden="true"
                  style={{
                    transition: prefersReducedMotion
                      ? "none"
                      : "opacity 500ms ease",
                  }}
                  className={`pointer-events-none absolute inset-0 bg-[#0B111E] ${
                    isGlobeExpanded
                      ? "opacity-[0.95]"
                      : globeZoomState === "zooming" && globeCrossfadeIn
                      ? "opacity-45"
                      : "opacity-0"
                  }`}
                />

                {/* 3D Painted Natural Earth Globe Canvas (starts at exact painted desk globe coordinates, then grows to full view) */}
                <div
                  style={{
                    ...globeBoxStyle,
                    transition: prefersReducedMotion
                      ? "none"
                      : "left 460ms cubic-bezier(0.22, 1, 0.36, 1), top 460ms cubic-bezier(0.22, 1, 0.36, 1), width 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
                  }}
                  className="absolute z-20 aspect-square"
                >
                  <Suspense
                    fallback={
                      <div className="w-full h-full rounded-full bg-[#2E4E6B]/60 border border-amber/30" />
                    }
                  >
                    <LazyPaintedGlobe3D
                      stops={stops}
                      activeIndex={activeStopIdx}
                      onSelectStop={setActiveStopIdx}
                      prefersReducedMotion={prefersReducedMotion}
                      showLabels={
                        isGlobeExpanded && globeViewMode === "globe"
                      }
                    />
                  </Suspense>
                </div>

                {/* Top Header Bar + Right Postcard Story Card / List View (visible when expanded) */}
                <div
                  style={{
                    transition: prefersReducedMotion
                      ? "none"
                      : "opacity 300ms ease",
                  }}
                  className={`relative z-30 w-full h-full flex flex-col justify-between p-4 sm:p-6 pointer-events-none ${
                    isGlobeExpanded ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {/* Top Row: Intro Line + Counter + Globe/List Toggle + Back to desk */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 ${
                      isGlobeExpanded ? "pointer-events-auto" : ""
                    }`}
                  >
                    <div>
                      <h2 className="font-serif text-2xl sm:text-3xl text-cream leading-none">
                        {PORTFOLIO.journey.heading}
                      </h2>
                      <p className="text-xs sm:text-sm text-creamMuted mt-1">
                        {PORTFOLIO.journey.subheading}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs sm:text-sm text-cream font-medium mr-1">
                        {GLOBE_COUNTER_LABEL}
                      </span>

                      <div
                        role="group"
                        aria-label="Zoomed places view mode"
                        className="inline-flex items-center p-0.5 rounded-lg bg-nightSurface border border-nightBorder text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => setGlobeViewMode("globe")}
                          aria-pressed={globeViewMode === "globe"}
                          className={`min-h-[30px] px-2.5 py-1 rounded-md font-medium transition-colors ${
                            globeViewMode === "globe"
                              ? "bg-amber text-night"
                              : "text-creamMuted hover:text-cream"
                          }`}
                        >
                          Globe
                        </button>
                        <button
                          type="button"
                          onClick={() => setGlobeViewMode("list")}
                          aria-pressed={globeViewMode === "list"}
                          className={`min-h-[30px] px-2.5 py-1 rounded-md font-medium transition-colors ${
                            globeViewMode === "list"
                              ? "bg-amber text-night"
                              : "text-creamMuted hover:text-cream"
                          }`}
                        >
                          List
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={closeGlobeZoom}
                        className="min-h-[32px] px-3 py-1 rounded-lg bg-nightSurface hover:bg-nightCard border border-amber/60 text-xs font-medium text-cream transition-colors"
                      >
                        Back to desk
                      </button>
                    </div>
                  </div>

                  {/* Main Body: Either All-Places List OR Right-Side Compact Postcard Story Card */}
                  {globeViewMode === "list" ? (
                    <div
                      className={`mt-3 flex-1 overflow-y-auto rounded-xl border border-nightBorder/80 bg-[#0D1422]/95 p-4 sm:p-5 ${
                        isGlobeExpanded ? "pointer-events-auto" : ""
                      }`}
                    >
                      <PlacesListView compact />
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col justify-start md:justify-center md:items-end mt-[236px] md:mt-0">
                      <div
                        className={`w-full md:w-[46%] flex flex-col gap-3 ${
                          isGlobeExpanded ? "pointer-events-auto" : ""
                        }`}
                      >
                        {/* Compact Postcard Story Card — Height Fits Content */}
                        <div className="h-fit rounded-xl bg-paperStock text-ink p-4 sm:p-5 shadow-polaroid border border-[#DFD4BE]">
                          <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-ink/15 text-xs text-inkMuted">
                            <span className="font-medium text-ink">
                              {activeStop.statusLabel}
                            </span>
                            <span>
                              {activeStopIdx + 1} of {stops.length}
                            </span>
                          </div>

                          <h3 className="font-serif text-2xl sm:text-3xl text-ink leading-tight mb-1.5">
                            {activeStop.place}
                          </h3>

                          <p className="text-sm text-ink/90 leading-relaxed">
                            {activeStop.note}
                          </p>

                          <div className="pt-3 mt-3.5 border-t border-ink/15 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveStopIdx(
                                    (prev) =>
                                      (prev - 1 + stops.length) % stops.length
                                  )
                                }
                                className="min-h-[32px] px-3 py-1 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
                              >
                                Previous
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveStopIdx(
                                    (prev) => (prev + 1) % stops.length
                                  )
                                }
                                className="min-h-[32px] px-3 py-1 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
                              >
                                Next
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={closeGlobeZoom}
                              className="min-h-[32px] px-3 py-1 rounded border border-ink/25 hover:bg-[#E7DCC7] text-ink transition-colors"
                            >
                              Back to desk
                            </button>
                          </div>
                        </div>

                        {/* Lived Stop Selector Pills (No numbered prefixes, no mono) */}
                        <div
                          role="tablist"
                          aria-label="Select a lived place on the globe"
                          className="flex flex-wrap items-center gap-1.5"
                        >
                          {stops.map((stop, idx) => {
                            const isSelected = idx === activeStopIdx;
                            return (
                              <button
                                key={stop.id}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => setActiveStopIdx(idx)}
                                className={`px-2.5 py-1 rounded-md text-xs transition-colors border ${
                                  isSelected
                                    ? "bg-amber text-night border-amber font-semibold"
                                    : "bg-night/90 text-creamMuted border-nightBorder hover:text-cream hover:border-amber/50"
                                }`}
                              >
                                {stop.place}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Terminal Whisper Bar + Plain Quick-Jump Links */}
          <div className="px-4 sm:px-5 py-2.5 bg-[#080C15] border-t border-nightBorder flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-xs text-creamMuted truncate">
              <span className="text-amber shrink-0">&gt;</span>
              <span aria-live="polite" className="truncate text-cream/95">
                {isZoomActive
                  ? "globe — drag to spin, hover city dots, or press Esc to return to desk"
                  : activeObj
                  ? activeObj.whisper
                  : "hover or tap an item on the desk to explore"}
              </span>
            </div>

            <div className="hidden md:flex flex-wrap items-center gap-1.5">
              {chipBarObjects.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onMouseEnter={() => handleHoverOrFocusObject(obj.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => handleHoverOrFocusObject(obj.id)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => handleTriggerObject(obj)}
                  className={`px-2.5 py-0.5 rounded text-xs transition-colors border ${
                    hoveredId === obj.id ||
                    (isZoomActive && obj.id === "globe")
                      ? "bg-amber text-night border-amber font-medium"
                      : "bg-nightSurface text-creamMuted border-nightBorder hover:text-cream hover:border-amber/50"
                  }`}
                >
                  {obj.destinationLabel}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* =================================================================
            MOBILE OBJECT LIST BELOW THE FULL SCALED SCENE (< md)
        ================================================================= */}
        <div className="md:hidden mt-3 grid grid-cols-1 gap-2">
          {PORTFOLIO.deskObjects.map((obj) => (
            <button
              key={obj.id}
              type="button"
              onFocus={() => {
                if (obj.id === "globe") preloadPaintedGlobe3D();
              }}
              onClick={() => handleTriggerObject(obj)}
              className="w-full min-h-[48px] text-left rounded-xl border border-nightBorder bg-nightSurface hover:border-amber/70 active:bg-nightCard px-4 py-2.5 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="min-w-0">
                <div className="font-serif text-lg text-cream leading-snug truncate">
                  {obj.destinationLabel}
                </div>
                <div className="text-xs text-creamMuted truncate">
                  {obj.objectName}
                </div>
              </div>
              <span className="text-xs font-medium text-amber shrink-0">
                {obj.externalHref ? "Watch" : "Open"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
