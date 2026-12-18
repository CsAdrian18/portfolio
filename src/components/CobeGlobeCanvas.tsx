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

/** Subdivide a great-circle route leg into short spherical-interpolated segments
 *  so arcs hug the curved globe surface and never protrude off the limb. */
function buildGreatCircleArcs(
  from: [number, number],
  to: [number, number],
  segments = 8,
  color: [number, number, number] = [0.91, 0.66, 0.32]
): Arc[] {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1 = toRad(from[0]);
  const lng1 = toRad(from[1]);
  const lat2 = toRad(to[0]);
  const lng2 = toRad(to[1]);

  const v1 = [
    Math.cos(lat1) * Math.cos(lng1),
    Math.sin(lat1),
    Math.cos(lat1) * Math.sin(lng1),
  ];
  const v2 = [
    Math.cos(lat2) * Math.cos(lng2),
    Math.sin(lat2),
    Math.cos(lat2) * Math.sin(lng2),
  ];

  const dot = Math.max(
    -1,
    Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2])
  );
  const omega = Math.acos(dot);
  if (omega < 1e-4) return [];

  const sinOmega = Math.sin(omega);
  const points: [number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = Math.sin((1 - t) * omega) / sinOmega;
    const b = Math.sin(t * omega) / sinOmega;
    const x = a * v1[0] + b * v2[0];
    const y = a * v1[1] + b * v2[1];
    const z = a * v1[2] + b * v2[2];
    const norm = Math.hypot(x, y, z) || 1;
    const lat = toDeg(Math.asin(Math.max(-1, Math.min(1, y / norm))));
    const lng = toDeg(Math.atan2(z / norm, x / norm));
    points.push([lat, lng]);
  }

  const arcs: Arc[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    arcs.push({
      from: points[i],
      to: points[i + 1],
      color,
    });
  }
  return arcs;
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

  const vx = -cosLat * Math.cos(lngRad);
  const vy = Math.sin(latRad);
  const vz = cosLat * Math.sin(lngRad);

  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  const rx = cosP * vx + sinP * vz;
  const ry = vy;
  const rz = cosP * vz - sinP * vx;

  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const rGlobe = 0.812;

  const sx = rx * rGlobe;
  const sy = (cosT * ry - sinT * rz) * rGlobe;
  const sz = sinT * ry + cosT * rz;

  return {
    xPct: ((sx + 1) / 2) * 100,
    yPct: ((-sy + 1) / 2) * 100,
    visible: sz > 0.16,
  };
}

function normalizeAngleDelta(target: number, current: number): number {
  const twoPi = Math.PI * 2;
  let diff = (((target - current + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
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

  const phiRef = useRef<number>(-Math.PI / 2 - (-79.5 * Math.PI) / 180);
  const thetaRef = useRef<number>((14 * Math.PI) / 180);
  const targetPhiRef = useRef<number | null>(phiRef.current);
  const targetThetaRef = useRef<number | null>(thetaRef.current);
  const pauseAutoUntilRef = useRef<number>(0);

  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const [isGrabbing, setIsGrabbing] = useState<boolean>(false);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);

  useEffect(() => {
    const stop = stops[activeIndex];
    if (stop?.coords) {
      const { lat, lng } = stop.coords;
      const desiredPhi = -Math.PI / 2 - (lng * Math.PI) / 180;
      const desiredTheta = Math.max(
        -0.55,
        Math.min(0.65, ((lat * Math.PI) / 180) * 0.65)
      );

      if (prefersReducedMotion) {
        phiRef.current = desiredPhi;
        thetaRef.current = desiredTheta;
        targetPhiRef.current = null;
        targetThetaRef.current = null;
      } else {
        targetPhiRef.current = desiredPhi;
        targetThetaRef.current = desiredTheta;
        pauseAutoUntilRef.current = Date.now() + 4000;
      }
    } else {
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

    const buildMarkers = (selectedIdx: number): Marker[] => {
      const visitedMarkers: Marker[] = PLACES.filter(
        (p) => p.type === "visited"
      ).map((p) => ({
        location: [p.lat, p.lng],
        size: 0.025,
        color: [0.8, 0.76, 0.68],
      }));

      const livedStopMarkers: Marker[] = stops
        .map((s, idx) => {
          if (!s.coords) return null;
          const isSelected = idx === selectedIdx;
          return {
            location: [s.coords.lat, s.coords.lng] as [number, number],
            size: isSelected ? 0.068 : 0.046,
            color: isSelected
              ? ([0.97, 0.8, 0.48] as [number, number, number])
              : ([0.91, 0.66, 0.32] as [number, number, number]),
          };
        })
        .filter(Boolean) as Marker[];

      return [...visitedMarkers, ...livedStopMarkers];
    };

    // Great-circle surface route arcs connecting Panama -> Germany -> Nigeria -> Saudi Arabia -> Spain -> Tallahassee, FL
    const livedWithCoords = stops.filter((s) => Boolean(s.coords));
    const routeArcs: Arc[] = livedWithCoords
      .slice(0, -1)
      .flatMap((fromStop, idx) => {
        const toStop = livedWithCoords[idx + 1];
        return buildGreatCircleArcs(
          [fromStop.coords!.lat, fromStop.coords!.lng],
          [toStop.coords!.lat, toStop.coords!.lng],
          10,
          [0.91, 0.66, 0.32]
        );
      });

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width,
      height: width,
      phi: phiRef.current,
      theta: thetaRef.current,
      dark: 1,
      diffuse: 1.3,
      mapSamples: 16000,
      mapBrightness: 5.6,
      mapBaseBrightness: 0.05,
      baseColor: [0.12, 0.18, 0.29],
      markerColor: [0.91, 0.66, 0.32],
      glowColor: [0.08, 0.13, 0.23],
      arcColor: [0.91, 0.66, 0.32],
      arcWidth: 0.5,
      arcHeight: 0.008, // Subdivided great-circle segments skim cleanly along the curved globe surface
      markerElevation: 0.01,
      markers: buildMarkers(activeIndex),
      arcs: routeArcs,
    });

    let rafId = 0;
    let frameCount = 0;

    const tick = () => {
      const now = Date.now();

      if (!isDraggingRef.current) {
        if (targetPhiRef.current !== null && targetThetaRef.current !== null) {
          const dPhi = normalizeAngleDelta(
            targetPhiRef.current,
            phiRef.current
          );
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
          phiRef.current += 0.0022;
        }
      }

      globe.update({
        width,
        height: width,
        phi: phiRef.current,
        theta: thetaRef.current,
        markers: buildMarkers(activeIndex),
      });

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

    tick();
    if (prefersReducedMotion) {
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
    thetaRef.current = Math.max(
      -0.75,
      Math.min(0.75, thetaRef.current + dy * 0.006)
    );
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
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D dot-matrix globe showing 5 countries lived and great-circle route arcs"
        className="w-full h-full block"
      />

      {/* Clickable Lived-Pin Overlay Hotspots synchronized with 3D rotation */}
      {projectedPins.map((pin) => {
        if (!pin.visible) return null;
        const isSelected = pin.index === activeIndex;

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
            className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
          >
            <span
              style={{ transform: "translateY(-13px)" }}
              className={`pointer-events-none whitespace-nowrap px-2 py-0.5 rounded text-[11px] font-sans leading-none border transition-opacity ${
                isSelected
                  ? "bg-amber text-night border-amber font-semibold shadow-sm opacity-100"
                  : "bg-night/90 text-cream/90 border-nightBorder/80 opacity-85 group-hover:opacity-100 group-hover:border-amber"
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
