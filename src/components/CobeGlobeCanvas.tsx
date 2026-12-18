"use client";

import React, { useEffect, useRef, useState } from "react";
import createGlobe, { Arc, Marker } from "cobe";
import { PLACES } from "@/data/places";
import { JourneyStop } from "@/content/portfolio";

interface CobeGlobeCanvasProps {
  stops: JourneyStop[];
  activeIndex: number;
  onSelectStop: (index: number) => void;
  prefersReducedMotion: boolean;
}

interface ProjectedPin {
  index: number;
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  visible: boolean;
}

/** Exact spherical projection matching cobe 2.2.1's internal shader coordinates */
function projectLatLng(
  lat: number,
  lng: number,
  phi: number,
  theta: number
): { xPct: number; yPct: number; visible: boolean } {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180 - Math.PI;
  const cosLat = Math.cos(latRad);

  // Unit sphere vector in cobe space
  const vx = -cosLat * Math.cos(lngRad);
  const vy = Math.sin(latRad);
  const vz = cosLat * Math.sin(lngRad);

  // Rotate by phi around Y
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  const rx = cosP * vx + sinP * vz;
  const ry = vy;
  const rz = cosP * vz - sinP * vx;

  // Rotate by theta around X; cobe base radius is 0.8 (+ markerElevation ~0.02)
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const rGlobe = 0.82;

  const sx = rx * rGlobe;
  const sy = (cosT * ry - sinT * rz) * rGlobe;
  const sz = sinT * ry + cosT * rz;

  return {
    xPct: ((sx + 1) / 2) * 100,
    yPct: ((-sy + 1) / 2) * 100,
    visible: sz > 0.14,
  };
}

function normalizeAngleDelta(target: number, current: number): number {
  const twoPi = Math.PI * 2;
  let diff = ((target - current + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  if (diff < -Math.PI) diff += twoPi;
  return diff;
}

export default function CobeGlobeCanvas({
  stops,
  activeIndex,
  onSelectStop,
  prefersReducedMotion,
}: CobeGlobeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Current & target spherical angles
  const phiRef = useRef<number>(-Math.PI / 2 - (-82.4 * Math.PI) / 180);
  const thetaRef = useRef<number>((24 * Math.PI) / 180);
  const targetPhiRef = useRef<number | null>(phiRef.current);
  const targetThetaRef = useRef<number | null>(thetaRef.current);
  const pauseAutoUntilRef = useRef<number>(0);

  // Drag interaction state
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const [isGrabbing, setIsGrabbing] = useState<boolean>(false);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);

  // Rotate globe smoothly whenever activeIndex changes to a stop with coordinates
  useEffect(() => {
    const stop = stops[activeIndex];
    if (stop?.coords) {
      const { lat, lng } = stop.coords;
      const desiredPhi = -Math.PI / 2 - (lng * Math.PI) / 180;
      const desiredTheta = Math.max(-0.55, Math.min(0.65, (lat * Math.PI) / 180 * 0.65));

      if (prefersReducedMotion) {
        phiRef.current = desiredPhi;
        thetaRef.current = desiredTheta;
        targetPhiRef.current = null;
        targetThetaRef.current = null;
      } else {
        targetPhiRef.current = desiredPhi;
        targetThetaRef.current = desiredTheta;
        pauseAutoUntilRef.current = Date.now() + 4200;
      }
    } else {
      // "what's next" — open horizon, gentle rotation resumes
      targetPhiRef.current = null;
      targetThetaRef.current = null;
      pauseAutoUntilRef.current = 0;
    }
  }, [activeIndex, stops, prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let width = container.clientWidth || 380;

    const handleResize = () => {
      if (containerRef.current) {
        width = containerRef.current.clientWidth || 380;
      }
    };
    window.addEventListener("resize", handleResize);

    // Build lived markers + visited cream dots from places.ts & stops
    const buildMarkers = (selectedIdx: number): Marker[] => {
      const visitedMarkers: Marker[] = PLACES.filter((p) => p.type === "visited").map(
        (p) => ({
          location: [p.lat, p.lng],
          size: 0.026,
          color: [0.82, 0.77, 0.68], // small dim cream dots
        })
      );

      const livedStopMarkers: Marker[] = stops
        .map((s, idx) => {
          if (!s.coords) return null;
          const isSelected = idx === selectedIdx;
          return {
            location: [s.coords.lat, s.coords.lng] as [number, number],
            size: isSelected ? 0.072 : 0.048,
            color: isSelected
              ? ([1.0, 0.85, 0.52] as [number, number, number])
              : ([0.96, 0.72, 0.34] as [number, number, number]),
          };
        })
        .filter(Boolean) as Marker[];

      return [...visitedMarkers, ...livedStopMarkers];
    };

    // Build sequential 3D glowing arcs connecting Panama -> Germany -> Nigeria -> Saudi Arabia -> Spain -> FSU -> FL today
    const livedWithCoords = stops.filter((s) => Boolean(s.coords));
    const routeArcs: Arc[] = livedWithCoords.slice(0, -1).map((fromStop, idx) => {
      const toStop = livedWithCoords[idx + 1];
      return {
        from: [fromStop.coords!.lat, fromStop.coords!.lng],
        to: [toStop.coords!.lat, toStop.coords!.lng],
        color: [0.96, 0.72, 0.34],
      };
    });

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width,
      height: width,
      phi: phiRef.current,
      theta: thetaRef.current,
      dark: 1,
      diffuse: 1.35,
      mapSamples: 16000,
      mapBrightness: 5.8,
      mapBaseBrightness: 0.06,
      baseColor: [0.13, 0.19, 0.31],
      markerColor: [0.96, 0.72, 0.34],
      glowColor: [0.09, 0.14, 0.25],
      arcColor: [0.96, 0.72, 0.34],
      arcWidth: 0.55,
      arcHeight: 0.22,
      markerElevation: 0.015,
      markers: buildMarkers(activeIndex),
      arcs: routeArcs,
    });

    let rafId = 0;
    let frameCount = 0;

    const tick = () => {
      const now = Date.now();

      if (!isDraggingRef.current) {
        if (targetPhiRef.current !== null && targetThetaRef.current !== null) {
          const dPhi = normalizeAngleDelta(targetPhiRef.current, phiRef.current);
          const dTheta = targetThetaRef.current - thetaRef.current;
          phiRef.current += dPhi * 0.095;
          thetaRef.current += dTheta * 0.095;

          if (Math.abs(dPhi) < 0.003 && Math.abs(dTheta) < 0.003) {
            phiRef.current = targetPhiRef.current;
            thetaRef.current = targetThetaRef.current;
            targetPhiRef.current = null;
            targetThetaRef.current = null;
          }
        } else if (!prefersReducedMotion && now > pauseAutoUntilRef.current) {
          // Slow cinematic auto-rotation
          phiRef.current += 0.0024;
        }
      }

      globe.update({
        width,
        height: width,
        phi: phiRef.current,
        theta: thetaRef.current,
        markers: buildMarkers(activeIndex),
      });

      // Update projected clickable overlay pins every 2nd frame (~30Hz DOM sync while WebGL runs 60fps)
      frameCount += 1;
      if (frameCount % 2 === 1) {
        const nextPins: ProjectedPin[] = [];
        stops.forEach((s, idx) => {
          if (!s.coords) return;
          const proj = projectLatLng(
            s.coords.lat,
            s.coords.lng,
            phiRef.current,
            thetaRef.current
          );
          nextPins.push({
            index: idx,
            id: s.id,
            label: s.place,
            xPct: proj.xPct,
            yPct: proj.yPct,
            visible: proj.visible,
          });
        });
        setProjectedPins(nextPins);
      }

      if (!prefersReducedMotion || isDraggingRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Initial render + start loop (for reduced motion, run once synchronously so static globe & pins appear immediately)
    tick();
    if (prefersReducedMotion) {
      // One extra tick after texture decode settles
      const t = setTimeout(tick, 120);
      return () => {
        clearTimeout(t);
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", handleResize);
        globe.destroy();
      };
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      globe.destroy();
    };
  }, [activeIndex, stops, prefersReducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    setIsGrabbing(true);
    targetPhiRef.current = null;
    targetThetaRef.current = null;
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !pointerDownRef.current) return;
    const dx = e.clientX - pointerDownRef.current.x;
    const dy = e.clientY - pointerDownRef.current.y;
    pointerDownRef.current = { x: e.clientX, y: e.clientY };

    phiRef.current += dx * 0.0075;
    thetaRef.current = Math.max(-0.75, Math.min(0.75, thetaRef.current + dy * 0.006));
    pauseAutoUntilRef.current = Date.now() + 3000;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    setIsGrabbing(false);
    pointerDownRef.current = null;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative w-full max-w-[390px] aspect-square mx-auto select-none touch-none ${
        isGrabbing ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Subtle radial backlight behind the 3D globe */}
      <div
        aria-hidden="true"
        className="absolute inset-6 rounded-full bg-amber/5 blur-2xl pointer-events-none"
      />

      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D dot-matrix globe showing 5 countries lived and route arcs"
        className="w-full h-full block"
      />

      {/* Clickable Lived-Pin Overlay Hotspots synchronized with 3D rotation */}
      {projectedPins.map((pin) => {
        if (!pin.visible) return null;
        const isSelected = pin.index === activeIndex;
        // Slight vertical nudge for FSU vs FL today when both are visible together so labels stay distinct
        const nudgeY = pin.id === "fsu" ? -13 : pin.id === "fl" ? 13 : -11;

        return (
          <button
            key={pin.id}
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onSelectStop(pin.index)}
            aria-label={`Rotate globe to ${pin.label}`}
            style={{
              left: `${pin.xPct}%`,
              top: `${pin.yPct}%`,
            }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
          >
            <span
              style={{ transform: `translateY(${nudgeY}px)` }}
              className={`pointer-events-none whitespace-nowrap px-1.5 py-0.5 rounded font-mono text-[10px] leading-none border transition-opacity ${
                isSelected
                  ? "bg-amber text-night border-amber font-semibold shadow-sm opacity-100"
                  : "bg-night/85 text-cream/90 border-nightBorder/80 opacity-80 group-hover:opacity-100 group-hover:border-amber"
              }`}
            >
              {pin.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
