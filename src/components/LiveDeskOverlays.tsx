"use client";

import React, { useEffect, useRef, useState } from "react";

interface LiveDeskOverlaysProps {
  isNight: boolean;
  isLampLit: boolean;
  activePaintBgUrl: string;
  paused: boolean; // true when prefersReducedMotion or document.hidden
  prefersReducedMotion?: boolean;
  cursorNorm: { x: number; y: number }; // 0..1 across stage
  isMonitorZoomed: boolean;
  toluSpeechLine: string | null;
  toluMood?: "normal" | "perk" | "smile";
  toluEasterKey?: number;
  flTimeText?: string;
  flStatusText?: string;
}

const MONITOR_STATUS_LINES = [
  "sentinel-id   :: read-only graph checks (7/7 ok)",
  "majorhub-ios  :: local asyncstorage · zero accounts",
  "tolu-pi       :: lan ollama brain @ zimaboard",
];

/** Rain streaks clipped strictly to the upper and lower right-window glass panes */
function WindowRainAndCityOverlay({
  disabled,
}: {
  disabled: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [litWindows, setLitWindows] = useState<boolean[]>([
    true,
    false,
    true,
    false,
  ]);

  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      setLitWindows((prev) => {
        const next = [...prev];
        const idx = Math.floor(Math.random() * next.length);
        next[idx] = !next[idx];
        return next;
      });
    }, 3400);
    return () => clearInterval(timer);
  }, [disabled]);

  useEffect(() => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const w = 240;
    const h = 380;
    canvas.width = w;
    canvas.height = h;

    const drops = Array.from({ length: 20 }, (_, i) => ({
      x: (i * 39) % w,
      y: (i * 57) % h,
      len: 13 + (i % 4) * 5,
      speed: 1.45 + (i % 3) * 0.45,
      alpha: 0.09 + (i % 3) * 0.04,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      for (const d of drops) {
        ctx.strokeStyle = `rgba(202, 222, 250, ${d.alpha})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.2, d.y + d.len);
        ctx.stroke();

        d.y += d.speed;
        d.x -= d.speed * 0.2;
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

  const cityWindowSpots = [
    { left: "78.4%", top: "41.3%", w: "0.42%", h: "0.68%" },
    { left: "81.15%", top: "46.8%", w: "0.38%", h: "0.62%" },
    { left: "84.3%", top: "40.2%", w: "0.36%", h: "0.58%" },
    { left: "86.1%", top: "44.7%", w: "0.4%", h: "0.62%" },
  ];

  return (
    <>
      {/* Distant city apartment windows switching gently on/off */}
      {cityWindowSpots.map((win, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          style={{
            left: win.left,
            top: win.top,
            width: win.w,
            height: win.h,
          }}
          className={`pointer-events-none absolute z-10 rounded-[1px] bg-[#F3C16D] transition-opacity duration-1000 ${
            litWindows[idx] ? "opacity-65" : "opacity-0"
          }`}
        />
      ))}

      {!disabled && (
        <div
          aria-hidden="true"
          style={{
            left: "77.5%",
            top: "3.5%",
            width: "15.7%",
            height: "54%",
            // Mask out horizontal window mullion (41%..48% height) and potted plant on lower-right sill
            clipPath:
              "polygon(0% 0%, 100% 0%, 100% 41%, 0% 41%, 0% 49%, 100% 49%, 100% 72%, 56% 72%, 56% 100%, 0% 100%)",
          }}
          className="pointer-events-none absolute z-10 overflow-hidden"
        >
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
      )}
    </>
  );
}

export default function LiveDeskOverlays({
  isNight,
  isLampLit,
  activePaintBgUrl,
  paused,
  prefersReducedMotion = false,
  cursorNorm,
  isMonitorZoomed,
  toluSpeechLine,
  toluMood = "normal",
  toluEasterKey = 0,
  flTimeText,
  flStatusText,
}: LiveDeskOverlaysProps) {
  const [typedCmd, setTypedCmd] = useState<string>("$ build --after-5");
  const [clockText, setClockText] = useState<string>("");
  const [toluBlink, setToluBlink] = useState<boolean>(false);
  const [idleHeyBubble, setIdleHeyBubble] = useState<boolean>(false);
  const [zimaLeds, setZimaLeds] = useState<[boolean, boolean, boolean]>([
    true,
    true,
    false,
  ]);
  const [lampFlickerOpacity, setLampFlickerOpacity] = useState<number>(1);

  const fullCmd = "$ build --after-5";

  // Subtle warm filament startup flicker on first mount
  useEffect(() => {
    if (paused || !isLampLit) {
      setLampFlickerOpacity(1);
      return;
    }
    setLampFlickerOpacity(0.76);
    const t1 = setTimeout(() => setLampFlickerOpacity(0.98), 110);
    const t2 = setTimeout(() => setLampFlickerOpacity(0.84), 220);
    const t3 = setTimeout(() => setLampFlickerOpacity(1), 380);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live Florida (America/New_York) clock fallback if parent hasn't supplied flTimeText
  useEffect(() => {
    if (flTimeText) return;
    const updateClock = () => {
      try {
        setClockText(
          new Intl.DateTimeFormat("en-US", {
            timeZone: "America/New_York",
            hour: "numeric",
            minute: "2-digit",
          }).format(new Date())
        );
      } catch {
        setClockText(
          new Date().toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
          })
        );
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, [flTimeText]);

  const displayedClock = flTimeText ?? clockText;

  // Terminal typewriter on the idle ultrawide monitor
  useEffect(() => {
    if (paused) {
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
  }, [paused]);

  // Tolu periodic blink + occasional tiny "hey?" bubble
  useEffect(() => {
    if (paused) {
      setToluBlink(false);
      setIdleHeyBubble(false);
      return;
    }
    const blinkInterval = setInterval(() => {
      setToluBlink(true);
      setTimeout(() => setToluBlink(false), 150);
    }, 4100);

    const heyInterval = setInterval(() => {
      setIdleHeyBubble(true);
      setTimeout(() => setIdleHeyBubble(false), 2400);
    }, 10500);

    return () => {
      clearInterval(blinkInterval);
      clearInterval(heyInterval);
    };
  }, [paused]);

  // ZimaBoard irregular disk & LAN activity LEDs
  useEffect(() => {
    if (paused) {
      setZimaLeds([true, false, true]);
      return;
    }
    let timeoutId: ReturnType<typeof setTimeout>;
    const tick = () => {
      setZimaLeds([
        true, // power stays steady
        Math.random() > 0.35, // disk activity burst
        Math.random() > 0.42, // LAN packet burst
      ]);
      timeoutId = setTimeout(tick, 140 + Math.random() * 520);
    };
    timeoutId = setTimeout(tick, 220);
    return () => clearTimeout(timeoutId);
  }, [paused]);

  // Compute Tolu eye tracking offset toward cursor (Pi OLED sits around x=0.408, y=0.668)
  const dx = paused ? 0 : Math.max(-1, Math.min(1, (cursorNorm.x - 0.408) * 3.2));
  const dy = paused ? 0 : Math.max(-1, Math.min(1, (cursorNorm.y - 0.668) * 3.2));

  const activeBubbleText = toluSpeechLine ?? (idleHeyBubble ? "hey?" : null);

  return (
    <>
      {/* 1. LAMP STARTUP WARMTH & DAYTIME MOVING DAPPLED SHADOWS */}
      {isLampLit && (
        <div
          aria-hidden="true"
          style={{
            opacity: lampFlickerOpacity,
            background:
              "radial-gradient(circle 34% at 32.5% 43%, rgba(232,169,81,0.16), transparent 72%)",
            mixBlendMode: "soft-light",
            transition: "opacity 90ms ease-out",
          }}
          className="pointer-events-none absolute inset-0 z-10"
        />
      )}

      {!isNight && !paused && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 day-dapple-overlay"
        />
      )}

      {/* 2. SUBTLE PLANT SWAY (Feathered painted ivy tail & lower macramé hanging plant) */}
      {!paused && (
        <>
          <div
            aria-hidden="true"
            style={{
              left: "3%",
              top: "18%",
              width: "10%",
              height: "28%",
              transformOrigin: "50% 0%",
              backgroundImage: `url(${activePaintBgUrl})`,
              backgroundSize: "1000% 357.14%",
              backgroundPosition: "3.33% 25%",
              WebkitMaskImage:
                "radial-gradient(ellipse 46% 48% at 50% 52%, black 42%, transparent 96%)",
              maskImage:
                "radial-gradient(ellipse 46% 48% at 50% 52%, black 42%, transparent 96%)",
            }}
            className="pointer-events-none absolute z-10 plant-sway-slow"
          />
          <div
            aria-hidden="true"
            style={{
              left: "66.5%",
              top: "12%",
              width: "9.5%",
              height: "26%",
              transformOrigin: "50% 0%",
              backgroundImage: `url(${activePaintBgUrl})`,
              backgroundSize: "1052.63% 384.61%",
              backgroundPosition: "73.48% 16.21%",
              WebkitMaskImage:
                "radial-gradient(ellipse 46% 48% at 50% 52%, black 42%, transparent 96%)",
              maskImage:
                "radial-gradient(ellipse 46% 48% at 50% 52%, black 42%, transparent 96%)",
            }}
            className="pointer-events-none absolute z-10 plant-sway-delayed"
          />
        </>
      )}

      {/* 2B. TONAL SCREEN-PRINTED "BA5" CHEST MARK ON THE BLACK HOODIE */}
      <div
        aria-hidden="true"
        style={{
          left: "15.55%",
          top: "68.4%",
          transform: "rotate(-6deg) skewY(-2deg)",
          opacity: !isNight ? 0.56 : isLampLit ? 0.48 : 0.18,
        }}
        className="pointer-events-none absolute z-10 select-none transition-opacity duration-500"
      >
        <div className="flex flex-col items-start leading-none">
          <span className="font-sans font-extrabold tracking-[0.14em] text-[7px] sm:text-[9px] lg:text-[11px] text-[#DFD6C7] drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">
            BA5
          </span>
          <span className="font-mono tracking-[0.18em] text-[3.5px] sm:text-[4.5px] lg:text-[5.5px] text-[#C8BEAE]/80 mt-[1px]">
            17:00
          </span>
        </div>
      </div>

      {/* 3. CLEAN READABLE TERMINAL & LIVE FL CLOCK ON THE 34" ULTRAWIDE MONITOR */}
      <div
        aria-hidden="true"
        style={{
          left: "37.8%",
          top: "43.6%",
          width: "24.4%",
          height: "18.2%",
        }}
        className={`pointer-events-none absolute z-10 overflow-hidden rounded-[2px] bg-[#0B101A]/95 text-cream flex flex-col justify-between px-[1.1%] py-[0.85%] transition-opacity duration-300 ${
          isMonitorZoomed ? "opacity-0" : isNight ? "opacity-95" : "opacity-88"
        }`}
      >
        {/* Top OS status bar with synchronized Florida time */}
        <div className="flex items-center justify-between pb-[0.35%] border-b border-white/10 font-mono text-[6px] sm:text-[8px] lg:text-[10px] text-creamMuted leading-none">
          <span className="inline-flex items-center gap-1 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-amber/90 shrink-0" />
            <span className="truncate">adrian@desk</span>
          </span>
          <span className="text-cream font-medium tracking-tight shrink-0">
            {displayedClock ? `FL · ${displayedClock}` : "FL"}
          </span>
        </div>

        {/* Center readable terminal prompt + clean build lines */}
        <div className="flex-1 flex flex-col justify-center gap-[4%] overflow-hidden px-[0.4%]">
          <div className="font-mono text-[7px] sm:text-[9.5px] lg:text-[12px] font-medium leading-tight text-amberBright truncate">
            <span>{typedCmd}</span>
            <span className="terminal-cursor" />
          </div>
          <div className="hidden sm:flex flex-col gap-[2px] font-mono text-[5.5px] lg:text-[7.5px] leading-snug text-creamMuted/80 truncate">
            {MONITOR_STATUS_LINES.map((ln) => (
              <span key={ln} className="truncate">
                {ln}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom subtle footer hint */}
        <div className="flex items-center justify-between pt-[0.25%] border-t border-white/5 font-mono text-[5px] sm:text-[6.8px] lg:text-[8.5px] text-creamMuted/75 leading-none">
          <span className="truncate">
            {flStatusText ?? "7 projects on workbench"}
          </span>
          <span className="text-amber/85 shrink-0">click to open ↗</span>
        </div>
      </div>

      {/* 4. ZIMABOARD IRREGULAR BLINKING ACTIVITY LEDS */}
      <span
        aria-hidden="true"
        style={{ left: "26.52%", top: "70.05%" }}
        className={`pointer-events-none absolute z-10 w-[0.35%] aspect-square rounded-full bg-emerald-400 shadow-[0_0_4px_#34d399] transition-opacity duration-75 ${
          zimaLeds[0] ? "opacity-90" : "opacity-25"
        }`}
      />
      <span
        aria-hidden="true"
        style={{ left: "27.15%", top: "70.05%" }}
        className={`pointer-events-none absolute z-10 w-[0.32%] aspect-square rounded-full bg-amber shadow-[0_0_5px_#E8A951] transition-opacity duration-75 ${
          zimaLeds[1] ? "opacity-95" : "opacity-15"
        }`}
      />
      <span
        aria-hidden="true"
        style={{ left: "30.78%", top: "70.05%" }}
        className={`pointer-events-none absolute z-10 w-[0.32%] aspect-square rounded-full bg-sky-400 shadow-[0_0_4px_#38bdf8] transition-opacity duration-75 ${
          zimaLeds[2] ? "opacity-90" : "opacity-15"
        }`}
      />

      {/* 5. TOLU'S LIVE BLINKING CURSOR-TRACKING FACE ON THE PI + SPEECH BUBBLE */}
      <div
        key={`tolu-face-${toluEasterKey}`}
        aria-hidden="true"
        style={{
          left: "39.52%",
          top: "65.3%",
          width: "2.58%",
          height: "3.05%",
        }}
        className={`pointer-events-none absolute z-10 rounded-[2px] bg-[#0B1622] border border-[#62B6CB]/35 flex items-center justify-center overflow-hidden shadow-[0_0_8px_rgba(122,212,232,0.28)] ${
          toluEasterKey > 0 && !prefersReducedMotion ? "tolu-face-perk" : ""
        }`}
      >
        <svg
          viewBox="0 0 36 28"
          className="w-full h-full"
          style={{
            transform: `translate(${(dx * 2.2).toFixed(2)}px, ${(
              dy * 1.6
            ).toFixed(2)}px)`,
            transition: "transform 110ms ease-out",
          }}
        >
          {/* Left & Right glowing cyan eyes */}
          {toluMood === "smile" ? (
            <>
              <path
                d="M8.5 13 Q11.5 8.5 14.5 13"
                fill="none"
                stroke="#8BE3F5"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M21.5 13 Q24.5 8.5 27.5 13"
                fill="none"
                stroke="#8BE3F5"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </>
          ) : toluBlink ? (
            <>
              <rect x="8" y="11" width="6" height="1.8" rx="0.9" fill="#8BE3F5" />
              <rect x="22" y="11" width="6" height="1.8" rx="0.9" fill="#8BE3F5" />
            </>
          ) : toluMood === "perk" ? (
            <>
              <rect x="8.5" y="7.5" width="5" height="6.6" rx="2" fill="#8BE3F5" />
              <rect x="22.5" y="7.5" width="5" height="6.6" rx="2" fill="#8BE3F5" />
            </>
          ) : (
            <>
              <rect x="9" y="8.5" width="4.4" height="5.4" rx="1.6" fill="#8BE3F5" />
              <rect x="22.6" y="8.5" width="4.4" height="5.4" rx="1.6" fill="#8BE3F5" />
            </>
          )}
          {/* Mouth */}
          {toluMood === "smile" ? (
            <path
              d="M13 18 Q18 23.2 23 18"
              fill="none"
              stroke="#8BE3F5"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ) : toluSpeechLine ? (
            <ellipse cx="18" cy="19.5" rx="3.5" ry="2.3" fill="#8BE3F5" />
          ) : (
            <path
              d="M14.5 18.5 Q18 21.8 21.5 18.5"
              fill="none"
              stroke="#8BE3F5"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      {/* Tolu tiny speech bubble ("hey?" or active spoken / easter-egg line) */}
      {activeBubbleText && (
        <div
          key={`tolu-bubble-${toluEasterKey}-${activeBubbleText}`}
          aria-live="polite"
          style={{
            left: "39.6%",
            top: "64.4%",
            transform: "translate(-50%, -100%)",
          }}
          className={`pointer-events-none absolute z-20 max-w-[196px] px-2.5 py-1 rounded-md bg-paperStock text-ink border border-ink/25 shadow-md text-[10px] sm:text-[11px] font-medium leading-snug text-center ${
            toluEasterKey > 0 && !prefersReducedMotion ? "tolu-bubble-pop" : ""
          }`}
        >
          {activeBubbleText}
        </div>
      )}

      {/* 6. POUR-OVER COFFEE BREWING (Drips falling into carafe + slowly rising coffee level + kettle & mug steam) */}
      {/* Rising coffee level inside the glass carafe */}
      <div
        aria-hidden="true"
        style={{
          left: "33.45%",
          top: "76.1%",
          width: "2.85%",
          height: "3.4%",
        }}
        className="pointer-events-none absolute z-10 overflow-hidden rounded-b-full flex items-end"
      >
        <div
          className={`w-full bg-gradient-to-t from-[#24130B]/85 via-[#4A2816]/75 to-[#8C5230]/65 rounded-b-full ${
            paused ? "h-[68%]" : "coffee-level-fill"
          }`}
        />
      </div>

      {/* Falling coffee drips from dripper cone tip into carafe */}
      {!paused && (
        <div
          aria-hidden="true"
          style={{
            left: "34.65%",
            top: "73.4%",
            width: "0.5%",
            height: "3.6%",
          }}
          className="pointer-events-none absolute z-10 overflow-hidden"
        >
          <span className="coffee-drip-dot block w-full aspect-square rounded-full bg-[#B97748]" />
        </div>
      )}

      {/* Steam curling up from gooseneck kettle spout */}
      {!paused && (
        <svg
          viewBox="0 0 36 48"
          fill="none"
          aria-hidden="true"
          style={{
            left: "30.6%",
            top: "63.8%",
            width: "3.2%",
            height: "7.8%",
          }}
          className="pointer-events-none absolute z-10"
        >
          <path
            d="M18 44C14 33 22 24 17 10"
            stroke="#F4EDE0"
            strokeOpacity="0.32"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="steam-wisp-1"
          />
          <path
            d="M25 45C28 34 21 25 25 13"
            stroke="#F4EDE0"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="steam-wisp-2"
          />
        </svg>
      )}

      {/* Steam curling up from the ceramic mug on the right */}
      {!paused && (
        <svg
          viewBox="0 0 40 48"
          fill="none"
          aria-hidden="true"
          style={{
            left: "75.6%",
            top: "64.2%",
            width: "4.2%",
            height: "8.4%",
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
            strokeOpacity="0.25"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="steam-wisp-2"
          />
        </svg>
      )}

      {/* 7. NIGHT WINDOW RAIN STREAKS & CITY WINDOWS */}
      {isNight && <WindowRainAndCityOverlay disabled={paused} />}
    </>
  );
}
