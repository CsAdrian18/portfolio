"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useReducedMotion } from "framer-motion";
import { PORTFOLIO, DeskObjectId, DeskObjectItem } from "@/content/portfolio";
import { Volume2, VolumeX } from "lucide-react";

interface DeskSceneProps {
  onSelectObject: (
    targetSection: string,
    spotlightProjectId?: string,
    fromGlobe?: boolean
  ) => void;
}

export type DeskTimeMode = "night" | "day";

interface HotspotBox {
  left: string;
  top: string;
  width: string;
  height: string;
  centerX: number;
  centerY: number;
  tooltipAlign?: "left" | "center" | "right";
}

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
    centerX: 75.65,
    centerY: 61.2,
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
  const audioCtxRef = useRef<AudioContext | null>(null);

  const fullCmd = "$ build --after-5";
  const isNight = timeMode === "night";
  const isLampLit = isNight && lampOn;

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

  const activeObj: DeskObjectItem | undefined = PORTFOLIO.deskObjects.find(
    (o) => o.id === hoveredId
  );
  const activeHotspot = hoveredId ? OBJECT_HOTSPOTS[hoveredId] : null;
  const aimX = activeHotspot ? activeHotspot.centerX : 46;
  const aimY = activeHotspot ? activeHotspot.centerY : 64;

  const handleTriggerObject = (obj: DeskObjectItem) => {
    if (obj.externalHref) {
      window.open(obj.externalHref, "_blank", "noopener,noreferrer");
      return;
    }
    if (!obj.targetSection) return;
    onSelectObject(
      obj.targetSection,
      obj.spotlightProjectId,
      obj.id === "globe"
    );
  };

  const laptopObj = PORTFOLIO.deskObjects.find((o) => o.id === "laptop");
  const mugObj = PORTFOLIO.deskObjects.find((o) => o.id === "mug");

  const chipBarObjects = PORTFOLIO.deskObjects.filter(
    (o) => o.showInChipBar !== false
  );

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
              Click the lamp to toggle lights, switch between After 5 and 9–5, or select any item on the desk.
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
            PAINTED GOUACHE SCENE + CODE INTERACTION LAYER (Desktop & Mobile)
        ================================================================= */}
        <div className="relative rounded-2xl border border-nightBorder bg-[#0A0F1A] shadow-2xl overflow-hidden">
          {/* 16:9 Fixed-Aspect Stage (zero layout shift on load) */}
          <div className="relative w-full aspect-video select-none bg-[#0B101B]">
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

            {/* SOFT RADIAL LAMP-AIM LIGHT MASK (mix-blend soft-light following hovered object) */}
            {isLampLit && (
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
              className={`pointer-events-none absolute z-10 overflow-hidden p-1 sm:p-1.5 lg:p-2.5 flex flex-col justify-between transition-opacity duration-300 ${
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

            {/* LIVE OVERLAY 3: SUBTLE RISING MUG STEAM (CSS, hidden on reduced motion) */}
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
            <WindowRainCanvas disabled={prefersReducedMotion || !isNight} />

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
                  type="button"
                  aria-label={`${obj.destinationLabel} (${obj.objectName})`}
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
                  className="group absolute z-20 min-w-[44px] min-h-[44px] rounded-xl cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-amber transition-all"
                >
                  {/* Soft warm radial glow behind the hovered/focused object */}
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

                  {/* Clean small label tooltip */}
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

          {/* Bottom Terminal Whisper Bar + Plain Quick-Jump Links */}
          <div className="px-4 sm:px-5 py-2.5 bg-[#080C15] border-t border-nightBorder flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-xs text-creamMuted truncate">
              <span className="text-amber shrink-0">&gt;</span>
              <span aria-live="polite" className="truncate text-cream/95">
                {activeObj
                  ? activeObj.whisper
                  : "hover or tap an item on the desk to explore"}
              </span>
            </div>

            <div className="hidden md:flex flex-wrap items-center gap-1.5">
              {chipBarObjects.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(obj.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(obj.id)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => handleTriggerObject(obj)}
                  className={`px-2.5 py-0.5 rounded text-xs transition-colors border ${
                    hoveredId === obj.id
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
