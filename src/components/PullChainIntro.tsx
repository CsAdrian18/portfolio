"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

interface PullChainIntroProps {
  viewportH: number;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  onPlayClickSound: () => void;
  onTriggerReveal: () => void;
  onFullyRetracted: () => void;
}

const PULL_CLICK_THRESHOLD_PX = 68; // Crisp tactile detent within comfortable drag range

export default function PullChainIntro({
  viewportH,
  isMobile,
  prefersReducedMotion,
  onPlayClickSound,
  onTriggerReveal,
  onFullyRetracted,
}: PullChainIntroProps) {
  const [armed, setArmed] = useState<boolean>(false);
  const [retracting, setRetracting] = useState<boolean>(false);
  const [triggered, setTriggered] = useState<boolean>(false);
  const [inviteSway, setInviteSway] = useState<boolean>(false);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const wireRef = useRef<SVGLineElement | null>(null);
  const claspRef = useRef<SVGGElement | null>(null);
  const beadRefs = useRef<(SVGCircleElement | null)[]>([]);
  const tagWrapRef = useRef<HTMLDivElement | null>(null);

  // Chain base geometry: ~45% viewport height on desktop, ~35% on mobile
  const baseChainLen = Math.max(
    180,
    Math.round(viewportH * (isMobile ? 0.35 : 0.45))
  );
  const beadSpacing = 13;
  const beadCount = Math.max(15, Math.round(baseChainLen / beadSpacing));

  // Mutable physics state for 60/120fps direct DOM transforms (zero React re-renders per frame)
  const physRef = useRef({
    currY: 0,
    velY: 0,
    targetY: 0,
    dragging: false,
    backdropSwipe: false,
    startClientY: 0,
    maxTravel: 0,
    thresholdCrossed: false,
    revealFired: false,
    elasticRelease: false,
  });

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  // Focus starts on the "Turn on the lamp" button
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      buttonRef.current?.focus();
    });
    return () => {
      cancelAnimationFrame(raf);
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  // Optional static mid-pull / rebound preview param (?pull=128 or ?pull=-22) for deterministic visual QA
  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion) return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("pull");
    if (q) {
      const px = Number(q);
      if (!Number.isNaN(px)) {
        physRef.current.targetY = px;
        if (px >= PULL_CLICK_THRESHOLD_PX) {
          physRef.current.thresholdCrossed = true;
          setArmed(true);
        }
      }
    }
    if (params.get("retract") === "1") {
      setRetracting(true);
    }
  }, [prefersReducedMotion]);

  // 6-second idle gentle 2s invite sway (never force-skips)
  useEffect(() => {
    if (prefersReducedMotion || triggered) return;
    const id = setTimeout(() => {
      if (!physRef.current.dragging && !physRef.current.revealFired) {
        setInviteSway(true);
      }
    }, 6000);
    return () => clearTimeout(id);
  }, [prefersReducedMotion, triggered]);

  const fireRevealAndRetract = useCallback(
    (withQuickTug: boolean) => {
      const p = physRef.current;
      if (p.revealFired) return;
      p.revealFired = true;
      p.dragging = false;
      setTriggered(true);
      setInviteSway(false);

      try {
        navigator.vibrate?.(10);
      } catch {}
      onPlayClickSound();

      if (prefersReducedMotion) {
        onTriggerReveal();
        onFullyRetracted();
        return;
      }

      const beginBounceAndLampOn = () => {
        p.targetY = 0;
        p.elasticRelease = true;
        // Kick upward velocity slightly for crisp elastic overshoot bounce (0.6s)
        if (p.currY < 40) {
          p.currY = 48;
        }
        p.velY = -180;
        onTriggerReveal();

        // After 0.6s elastic bounce, retract chain out of view over 0.4s
        scheduleTimer(() => {
          setRetracting(true);
        }, 600);

        scheduleTimer(() => {
          onFullyRetracted();
        }, 1000);
      };

      if (withQuickTug) {
        p.targetY = 54;
        scheduleTimer(beginBounceAndLampOn, 110);
      } else {
        beginBounceAndLampOn();
      }
    },
    [
      onFullyRetracted,
      onPlayClickSound,
      onTriggerReveal,
      prefersReducedMotion,
    ]
  );

  // Scroll down once triggers reveal
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (physRef.current.revealFired) return;
      if (e.deltaY > 18) {
        fireRevealAndRetract(true);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [fireRevealAndRetract]);

  // Spring physics loop (stiffness ~180, damping ~14 during pull; underdamped elastic bounce on release)
  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      rafId = requestAnimationFrame(step);
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const p = physRef.current;
      // Stiffness ~180, damping ~14 while pulling; slightly livelier elastic overshoot on release
      const k = p.elasticRelease ? 225 : 180;
      const c = p.elasticRelease ? 11.2 : 14;

      const force = -k * (p.currY - p.targetY) - c * p.velY;
      p.velY += force * dt;
      p.currY += p.velY * dt;

      // Clamp upward rebound so chain doesn't compress unrealistically far into ceiling
      if (p.currY < -34) {
        p.currY = -34;
        p.velY *= -0.35;
      }

      const y = p.currY;

      // Check ~120px pull click threshold during active drag
      if (
        p.dragging &&
        !p.thresholdCrossed &&
        y >= PULL_CLICK_THRESHOLD_PX
      ) {
        p.thresholdCrossed = true;
        setArmed(true);
        try {
          navigator.vibrate?.(10);
        } catch {}
        onPlayClickSound();
      } else if (
        p.dragging &&
        p.thresholdCrossed &&
        y < PULL_CLICK_THRESHOLD_PX - 18
      ) {
        p.thresholdCrossed = false;
        setArmed(false);
      }

      // Apply pure GPU transforms to SVG wire, spreading beads, clasp, and paper tag
      const totalLen = Math.max(40, baseChainLen + y);
      if (wireRef.current) {
        const scaleY = totalLen / baseChainLen;
        wireRef.current.style.transform = `scaleY(${scaleY.toFixed(4)})`;
      }

      const count = beadRefs.current.length;
      for (let i = 0; i < count; i++) {
        const bead = beadRefs.current[i];
        if (!bead) continue;
        // Beads spread proportionally along the stretched chain
        const ratio = (i + 1) / count;
        const dy = y * ratio;
        bead.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
      }

      if (claspRef.current) {
        claspRef.current.style.transform = `translate3d(0, ${y.toFixed(
          2
        )}px, 0)`;
      }

      if (tagWrapRef.current) {
        tagWrapRef.current.style.transform = `translate3d(-50%, ${y.toFixed(
          2
        )}px, 0)`;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [baseChainLen, onPlayClickSound, prefersReducedMotion]);

  const computeResistedPull = (rawDy: number) => {
    if (rawDy <= 0) {
      return Math.max(-14, rawDy * 0.14);
    }
    // Smooth 1:1 initial travel with progressive spring resistance past click threshold
    return 165 * Math.tanh(rawDy / 128);
  };

  // Unified chain + tag pointer handlers so grabbing ANY part of the chain or tag drags smoothly
  const handleChainColumnPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (physRef.current.revealFired || prefersReducedMotion) return;
    e.preventDefault();
    e.stopPropagation();
    setInviteSway(false);
    const p = physRef.current;
    p.dragging = true;
    p.backdropSwipe = false;
    p.startClientY = e.clientY;
    p.maxTravel = 0;
    p.elasticRelease = false;
    p.thresholdCrossed = false;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    buttonRef.current?.focus();
  };

  const handleChainColumnPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const p = physRef.current;
    if (!p.dragging || p.backdropSwipe || p.revealFired) return;
    const rawDy = e.clientY - p.startClientY;
    p.maxTravel = Math.max(p.maxTravel, Math.abs(rawDy));
    p.targetY = computeResistedPull(rawDy);
  };

  const handleChainColumnPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const p = physRef.current;
    if (!p.dragging || p.backdropSwipe || p.revealFired) return;
    const rawDy = e.clientY - p.startClientY;
    p.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    // Tap (< 10px) OR pulled downward >= 46px / crossed threshold -> click lamp on!
    if (p.maxTravel < 10) {
      fireRevealAndRetract(true);
    } else if (
      p.thresholdCrossed ||
      rawDy >= 46 ||
      p.currY >= PULL_CLICK_THRESHOLD_PX - 12
    ) {
      fireRevealAndRetract(false);
    } else {
      // Tiny partial tug bounces physically back to rest
      p.targetY = 0;
      setArmed(false);
    }
  };

  // Keyboard Enter / Space click handler on the accessible button
  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (physRef.current.revealFired) return;
    // e.detail === 0 indicates keyboard activation (Enter / Space) or assistive tech click
    if (e.detail === 0 || prefersReducedMotion) {
      fireRevealAndRetract(true);
    }
  };

  // Swipe down anywhere on the dark room backdrop also pulls & triggers
  const handleBackdropPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (physRef.current.revealFired || prefersReducedMotion) return;
    const p = physRef.current;
    p.dragging = true;
    p.backdropSwipe = true;
    p.startClientY = e.clientY;
    p.maxTravel = 0;
    setInviteSway(false);
  };

  const handleBackdropPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    if (!p.dragging || !p.backdropSwipe || p.revealFired) return;
    const rawDy = e.clientY - p.startClientY;
    p.maxTravel = Math.max(p.maxTravel, Math.abs(rawDy));
    if (rawDy > 0) {
      p.targetY = computeResistedPull(rawDy);
    }
  };

  const handleBackdropPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    if (!p.dragging || !p.backdropSwipe || p.revealFired) return;
    const rawDy = e.clientY - p.startClientY;
    p.dragging = false;
    p.backdropSwipe = false;

    if (rawDy >= 52 || p.thresholdCrossed) {
      fireRevealAndRetract(rawDy < PULL_CLICK_THRESHOLD_PX);
    } else {
      p.targetY = 0;
      setArmed(false);
    }
  };

  /* =========================================================================
     REDUCED MOTION MODE: Simple accessible "Turn on the lamp" button, instant switch
  ========================================================================= */
  if (prefersReducedMotion) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-auto">
        <button
          ref={buttonRef}
          type="button"
          aria-label="Turn on the lamp"
          onClick={() => fireRevealAndRetract(false)}
          className="min-h-[48px] px-6 py-3 rounded-xl bg-paperStock text-ink hover:bg-amber font-serif text-2xl shadow-2xl border border-amber/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
        >
          Turn on the lamp
        </button>
      </div>
    );
  }

  /* =========================================================================
     STANDARD INTERACTIVE PULL-CHAIN LAYER
  ========================================================================= */
  const svgHeight = baseChainLen + 230;

  return (
    <div
      onPointerDown={handleBackdropPointerDown}
      onPointerMove={handleBackdropPointerMove}
      onPointerUp={handleBackdropPointerUp}
      onPointerCancel={handleBackdropPointerUp}
      className={`fixed inset-0 z-40 select-none touch-none ${
        triggered ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Retracting chain + tag assembly anchored to top-center */}
      <div
        style={{
          transform: retracting
            ? "translate3d(-50%, -115%, 0)"
            : "translate3d(-50%, 0%, 0)",
          opacity: retracting ? 0 : 1,
          transition: retracting
            ? "transform 400ms cubic-bezier(0.4, 0, 0.2, 1), opacity 360ms ease"
            : "none",
        }}
        className="absolute top-0 left-1/2 w-44 flex flex-col items-center"
      >
        <div
          onPointerDown={handleChainColumnPointerDown}
          onPointerMove={handleChainColumnPointerMove}
          onPointerUp={handleChainColumnPointerUp}
          onPointerCancel={handleChainColumnPointerUp}
          className={`relative w-28 flex flex-col items-center cursor-grab active:cursor-grabbing ${
            inviteSway ? "pull-chain-invite-sway" : ""
          }`}
        >
          {/* Decorative SVG Beaded Metal Chain (aria-hidden so AT sees only the button) */}
          <svg
            aria-hidden="true"
            width="80"
            height={svgHeight}
            viewBox={`0 0 80 ${svgHeight}`}
            className="overflow-visible pointer-events-none block"
          >
            <defs>
              <radialGradient id="brassBeadGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#F6DC9F" />
                <stop offset="48%" stopColor="#BD914E" />
                <stop offset="100%" stopColor="#4A3519" />
              </radialGradient>
              <linearGradient id="brassClaspGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6A4E27" />
                <stop offset="50%" stopColor="#E7C27D" />
                <stop offset="100%" stopColor="#5D4320" />
              </linearGradient>
            </defs>

            {/* Top ceiling / lamp-socket brass grommet */}
            <rect
              x="33"
              y="0"
              width="14"
              height="6"
              rx="2"
              fill="url(#brassClaspGrad)"
            />

            {/* Subtle warm click spark ring at socket when pulled past threshold */}
            {armed && (
              <circle
                cx="40"
                cy="6"
                r="11"
                fill="none"
                stroke="#E8A951"
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
            )}

            {/* Inner taut metal wire */}
            <line
              ref={wireRef}
              x1="40"
              y1="4"
              x2="40"
              y2={baseChainLen}
              stroke="#8A6C3E"
              strokeOpacity="0.62"
              strokeWidth="1.35"
              style={{ transformOrigin: "40px 4px" }}
            />

            {/* Metallic beads spreading slightly along the stretched chain */}
            {Array.from({ length: beadCount }).map((_, idx) => {
              const cy = 11 + idx * ((baseChainLen - 14) / Math.max(1, beadCount - 1));
              return (
                <circle
                  key={idx}
                  ref={(el) => {
                    beadRefs.current[idx] = el;
                  }}
                  cx="40"
                  cy={cy}
                  r="3.3"
                  fill="url(#brassBeadGrad)"
                />
              );
            })}

            {/* Bottom brass bell connector clasp */}
            <g ref={claspRef}>
              <path
                d={`M36 ${baseChainLen - 1} L44 ${baseChainLen - 1} L46 ${
                  baseChainLen + 8
                } L34 ${baseChainLen + 8} Z`}
                fill="url(#brassClaspGrad)"
              />
              <circle
                cx="40"
                cy={baseChainLen + 11}
                r="3.2"
                fill="none"
                stroke="#D4AE6A"
                strokeWidth="1.4"
              />
            </g>
          </svg>

          {/* Small Paper Hang-Tag Button ("pull me" in the site serif) */}
          <div
            ref={tagWrapRef}
            style={{
              top: `${baseChainLen + 11}px`,
              left: "50%",
              transform: "translate3d(-50%, 0px, 0)",
            }}
            className="absolute"
          >
            <button
              ref={buttonRef}
              type="button"
              aria-label="Turn on the lamp"
              onClick={handleButtonClick}
              style={{
                clipPath:
                  "polygon(18% 0%, 82% 0%, 100% 14%, 100% 100%, 0% 100%, 0% 14%)",
              }}
              className={`group relative min-w-[66px] min-h-[82px] pt-3.5 pb-3 px-3.5 rounded-b-md cursor-grab active:cursor-grabbing flex flex-col items-center justify-between transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-amber ${
                armed
                  ? "bg-[#FBF3E2] text-[#171A21] shadow-[0_0_24px_rgba(232,169,81,0.55)]"
                  : "bg-[#EFE6D4] hover:bg-[#F7EFE0] text-[#171A21] shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
              }`}
            >
              {/* Punched brass eyelet hole on the paper tag */}
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 rounded-full bg-[#090D16] border-[1.5px] ${
                  armed ? "border-amber" : "border-[#9C7A44]"
                }`}
              />

              <span className="font-serif italic text-[21px] leading-none tracking-tight text-[#1A1D24] mt-1">
                pull me
              </span>

              <span
                aria-hidden="true"
                className={`w-4 h-[1.5px] rounded-full transition-colors ${
                  armed ? "bg-amber" : "bg-[#1A1D24]/25"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
