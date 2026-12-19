"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { JourneyStop } from "@/content/portfolio";
import { PLACES, PlaceEntry } from "@/data/places";

export interface PaintedGlobe3DProps {
  stops: JourneyStop[];
  activeIndex: number;
  onSelectStop: (index: number) => void;
  prefersReducedMotion: boolean;
  showLabels?: boolean;
  className?: string;
}

interface ProjectedStopLabel {
  index: number;
  id: string;
  place: string;
  x: number;
  y: number;
  opacity: number;
  isSelected: boolean;
}

interface HoveredCityTooltip {
  name: string;
  x: number;
  y: number;
}

const DEG2RAD = Math.PI / 180;

/**
 * Matches THREE.SphereGeometry(R) equirectangular UV mapping:
 * u = (lng + 180) / 360, v = (lat + 90) / 180
 */
function latLngToVec3(lat: number, lng: number, radius = 1): THREE.Vector3 {
  const latRad = lat * DEG2RAD;
  const lngRad = lng * DEG2RAD;
  const cosLat = Math.cos(latRad);
  return new THREE.Vector3(
    radius * cosLat * Math.cos(lngRad),
    radius * Math.sin(latRad),
    -radius * cosLat * Math.sin(lngRad)
  );
}

/** Shortest angular target from current -> desired in radians */
function shortestAngleTarget(current: number, desired: number): number {
  let diff = ((desired - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff;
}

/** Subdivide a great-circle spherical arc between two surface points */
function buildGreatCirclePoints(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
  radius: number,
  segments = 44
): THREE.Vector3[] {
  const vA = latLngToVec3(a.lat, a.lng, 1).normalize();
  const vB = latLngToVec3(b.lat, b.lng, 1).normalize();
  const omega = Math.acos(THREE.MathUtils.clamp(vA.dot(vB), -1, 1));
  const sinOmega = Math.sin(omega);
  const pts: THREE.Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    if (sinOmega < 1e-5) {
      pts.push(vA.clone().lerp(vB, t).normalize().multiplyScalar(radius));
    } else {
      const wA = Math.sin((1 - t) * omega) / sinOmega;
      const wB = Math.sin(t * omega) / sinOmega;
      const p = vA
        .clone()
        .multiplyScalar(wA)
        .add(vB.clone().multiplyScalar(wB))
        .normalize()
        .multiplyScalar(radius);
      pts.push(p);
    }
  }
  return pts;
}

// Non-lived visited city dots (exclude Tallahassee duplicate coordinate where lived amber pin already sits)
const VISITED_CITY_ENTRIES: PlaceEntry[] = PLACES.filter(
  (p) =>
    p.type === "city" &&
    !(Math.abs(p.lat - 30.4383) < 0.02 && Math.abs(p.lng - -84.2807) < 0.02)
);

export default function PaintedGlobe3D({
  stops,
  activeIndex,
  onSelectStop,
  prefersReducedMotion,
  showLabels = true,
  className = "",
}: PaintedGlobe3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  const [projectedLabels, setProjectedLabels] = useState<ProjectedStopLabel[]>(
    []
  );
  const [hoveredCity, setHoveredCity] = useState<HoveredCityTooltip | null>(
    null
  );

  // Mutable state shared safely with the WebGL animation loop
  const stateRef = useRef({
    activeIndex,
    prefersReducedMotion,
    showLabels,
    yaw: -((stops[activeIndex]?.coords.lng ?? -79.5199) * DEG2RAD + Math.PI / 2),
    pitch: (stops[activeIndex]?.coords.lat ?? 8.9824) * DEG2RAD,
    targetYaw: -(
      (stops[activeIndex]?.coords.lng ?? -79.5199) * DEG2RAD +
      Math.PI / 2
    ),
    targetPitch: (stops[activeIndex]?.coords.lat ?? 8.9824) * DEG2RAD,
    animatingToTarget: false,
    hasInteracted: false,
    isDragging: false,
    dragMoved: false,
    lastPointerX: 0,
    lastPointerY: 0,
    pointerX: -9999,
    pointerY: -9999,
    isVisible: true,
    routeDrawProgress: 1,
  });

  const onSelectStopRef = useRef(onSelectStop);
  onSelectStopRef.current = onSelectStop;

  // Update target rotation & route draw whenever activeIndex changes
  useEffect(() => {
    const s = stateRef.current;
    s.activeIndex = activeIndex;
    s.prefersReducedMotion = prefersReducedMotion;
    s.showLabels = showLabels;

    const targetStop = stops[activeIndex] ?? stops[0];
    if (targetStop?.coords) {
      const desiredYaw = -(targetStop.coords.lng * DEG2RAD + Math.PI / 2);
      const desiredPitch = THREE.MathUtils.clamp(
        targetStop.coords.lat * DEG2RAD,
        -1.2,
        1.2
      );
      s.targetYaw = shortestAngleTarget(s.yaw, desiredYaw);
      s.targetPitch = desiredPitch;

      if (prefersReducedMotion) {
        s.yaw = s.targetYaw;
        s.pitch = s.targetPitch;
        s.animatingToTarget = false;
        s.routeDrawProgress = 1;
      } else {
        s.animatingToTarget = true;
        s.routeDrawProgress = 0;
      }
    }
  }, [activeIndex, prefersReducedMotion, showLabels, stops]);

  useEffect(() => {
    const container = containerRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!container || !canvasWrap) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(0, 0, 3.95);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    canvasWrap.innerHTML = "";
    canvasWrap.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    // Lighting matching the gouache painting: warm tungsten rim/key from left lamp side, soft shadow on right
    const ambient = new THREE.AmbientLight(0x90a3bc, 0.85);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xf3dfc0, 0x1a2638, 0.55);
    scene.add(hemi);

    const lampKeyLight = new THREE.DirectionalLight(0xf6cb84, 1.85);
    lampKeyLight.position.set(-3.6, 1.8, 2.6);
    scene.add(lampKeyLight);

    const lampRimLight = new THREE.DirectionalLight(0xe8a951, 1.2);
    lampRimLight.position.set(-4.2, 0.7, -1.6);
    scene.add(lampRimLight);

    const shadowFill = new THREE.DirectionalLight(0x415a7c, 0.35);
    shadowFill.position.set(3.5, -1.1, 1.4);
    scene.add(shadowFill);

    // 2-axis gimbal so North always stays upright while facing any (lat, lng)
    const pitchGroup = new THREE.Group();
    const yawGroup = new THREE.Group();
    pitchGroup.add(yawGroup);
    scene.add(pitchGroup);

    // Painted Natural Earth Gouache Sphere (no stand, no meridian ring blocking the view)
    const sphereGeo = new THREE.SphereGeometry(1, 64, 48);
    const textureLoader = new THREE.TextureLoader();
    const globeTex = textureLoader.load("/scene/globe-map.webp");
    globeTex.colorSpace = THREE.SRGBColorSpace;
    globeTex.anisotropy = Math.min(
      8,
      renderer.capabilities.getMaxAnisotropy()
    );

    const sphereMat = new THREE.MeshStandardMaterial({
      map: globeTex,
      roughness: 0.92,
      metalness: 0.01,
    });
    const globeMesh = new THREE.Mesh(sphereGeo, sphereMat);
    yawGroup.add(globeMesh);

    // Build ordered great-circle route polyline across lived stops
    const allRoutePoints: THREE.Vector3[] = [];
    const legEndVertexIndices: number[] = [0];
    for (let i = 0; i < stops.length - 1; i++) {
      const legPts = buildGreatCirclePoints(
        stops[i].coords,
        stops[i + 1].coords,
        1.006,
        44
      );
      if (i === 0) {
        allRoutePoints.push(...legPts);
      } else {
        allRoutePoints.push(...legPts.slice(1));
      }
      legEndVertexIndices.push(allRoutePoints.length);
    }

    // Subtle faint full path trace + active warm amber great-circle route drawn in order up to activeIndex
    const faintRouteGeo = new THREE.BufferGeometry().setFromPoints(
      allRoutePoints
    );
    const faintRouteMat = new THREE.LineBasicMaterial({
      color: 0xd8c39a,
      transparent: true,
      opacity: 0.2,
    });
    const faintRouteLine = new THREE.Line(faintRouteGeo, faintRouteMat);
    yawGroup.add(faintRouteLine);

    const activeRouteGeo = new THREE.BufferGeometry().setFromPoints(
      allRoutePoints
    );
    const activeRouteMat = new THREE.LineBasicMaterial({
      color: 0xe8a951,
      transparent: true,
      opacity: 0.92,
    });
    const activeRouteLine = new THREE.Line(activeRouteGeo, activeRouteMat);
    yawGroup.add(activeRouteLine);

    // Lived stop pins (small warm amber pins + flat surface ring)
    const pinGeo = new THREE.SphereGeometry(0.02, 16, 16);
    const ringGeo = new THREE.RingGeometry(0.027, 0.04, 24);
    const stopLocalPositions: THREE.Vector3[] = [];
    const pinMeshes: THREE.Mesh[] = [];
    const ringMeshes: THREE.Mesh[] = [];

    stops.forEach((stop, idx) => {
      const pos = latLngToVec3(stop.coords.lat, stop.coords.lng, 1.012);
      stopLocalPositions.push(pos);

      const pinMat = new THREE.MeshBasicMaterial({
        color: idx === stateRef.current.activeIndex ? 0xf7ca7d : 0xe8a951,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      yawGroup.add(pin);
      pinMeshes.push(pin);

      const ringPos = latLngToVec3(stop.coords.lat, stop.coords.lng, 1.005);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf4c474,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: idx === stateRef.current.activeIndex ? 0.85 : 0.35,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(ringPos);
      ring.lookAt(ringPos.clone().multiplyScalar(2));
      yawGroup.add(ring);
      ringMeshes.push(ring);
    });

    // Visited city dots (tiny cream dots; name shown on hover/tap only)
    const cityDotGeo = new THREE.SphereGeometry(0.009, 10, 10);
    const cityDotMat = new THREE.MeshBasicMaterial({
      color: 0xf4ede0,
    });
    const cityLocalPositions: THREE.Vector3[] = [];

    VISITED_CITY_ENTRIES.forEach((city) => {
      const pos = latLngToVec3(city.lat, city.lng, 1.007);
      cityLocalPositions.push(pos);
      const dot = new THREE.Mesh(cityDotGeo, cityDotMat);
      dot.position.copy(pos);
      yawGroup.add(dot);
    });

    // Resize observer
    let width = container.clientWidth || 360;
    let height = container.clientHeight || 360;
    const handleResize = () => {
      if (!container) return;
      width = Math.max(120, container.clientWidth);
      height = Math.max(120, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Pause WebGL loop when scrolled completely off-screen
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        stateRef.current.isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    // Pointer interaction: drag to spin, hover/tap city dots or lived pins
    const tempVec = new THREE.Vector3();
    const camDir = new THREE.Vector3(0, 0, 1);

    const findNearestFrontMarker = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;

      pitchGroup.updateMatrixWorld(true);

      // Check lived pins first
      let bestStopIdx = -1;
      let bestStopDist = 18;
      for (let i = 0; i < stopLocalPositions.length; i++) {
        tempVec.copy(stopLocalPositions[i]).applyMatrix4(yawGroup.matrixWorld);
        const frontDot = tempVec.clone().normalize().dot(camDir);
        if (frontDot < 0.08) continue;
        tempVec.project(camera);
        const sx = (tempVec.x * 0.5 + 0.5) * width;
        const sy = (-tempVec.y * 0.5 + 0.5) * height;
        const d = Math.hypot(sx - px, sy - py);
        if (d < bestStopDist) {
          bestStopDist = d;
          bestStopIdx = i;
        }
      }

      // Check visited city dots
      let bestCity: HoveredCityTooltip | null = null;
      let bestCityDist = 15;
      for (let i = 0; i < cityLocalPositions.length; i++) {
        tempVec.copy(cityLocalPositions[i]).applyMatrix4(yawGroup.matrixWorld);
        const frontDot = tempVec.clone().normalize().dot(camDir);
        if (frontDot < 0.1) continue;
        tempVec.project(camera);
        const sx = (tempVec.x * 0.5 + 0.5) * width;
        const sy = (-tempVec.y * 0.5 + 0.5) * height;
        const d = Math.hypot(sx - px, sy - py);
        if (d < bestCityDist) {
          bestCityDist = d;
          bestCity = {
            name: VISITED_CITY_ENTRIES[i].name,
            x: sx,
            y: sy,
          };
        }
      }

      return { bestStopIdx, bestCity };
    };

    const onPointerDown = (e: PointerEvent) => {
      const s = stateRef.current;
      s.hasInteracted = true;
      s.animatingToTarget = false;
      s.isDragging = true;
      s.dragMoved = false;
      s.lastPointerX = e.clientX;
      s.lastPointerY = e.clientY;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const s = stateRef.current;
      const rect = container.getBoundingClientRect();
      s.pointerX = e.clientX - rect.left;
      s.pointerY = e.clientY - rect.top;

      if (s.isDragging) {
        const dx = e.clientX - s.lastPointerX;
        const dy = e.clientY - s.lastPointerY;
        if (Math.hypot(dx, dy) > 3) {
          s.dragMoved = true;
        }
        s.yaw += dx * 0.0065;
        s.pitch = THREE.MathUtils.clamp(s.pitch + dy * 0.0065, -1.22, 1.22);
        s.lastPointerX = e.clientX;
        s.lastPointerY = e.clientY;
        return;
      }

      const { bestStopIdx, bestCity } = findNearestFrontMarker(
        e.clientX,
        e.clientY
      );
      if (bestStopIdx >= 0) {
        renderer.domElement.style.cursor = "pointer";
        setHoveredCity(null);
      } else if (bestCity) {
        renderer.domElement.style.cursor = "pointer";
        setHoveredCity(bestCity);
      } else {
        renderer.domElement.style.cursor = "grab";
        setHoveredCity(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const s = stateRef.current;
      const wasDragMoved = s.dragMoved;
      s.isDragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      if (!wasDragMoved) {
        const { bestStopIdx, bestCity } = findNearestFrontMarker(
          e.clientX,
          e.clientY
        );
        if (bestStopIdx >= 0) {
          setHoveredCity(null);
          onSelectStopRef.current(bestStopIdx);
        } else if (bestCity) {
          setHoveredCity(bestCity);
        } else {
          setHoveredCity(null);
        }
      }
    };

    const onPointerLeave = () => {
      stateRef.current.isDragging = false;
      setHoveredCity(null);
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = "grab";
    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let frameCounter = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const s = stateRef.current;
      if (!s.isVisible) return;

      // Smoothly rotate toward selected stop, or gently idle-rotate until first interaction
      if (s.animatingToTarget) {
        const ease = 0.095;
        s.yaw += (s.targetYaw - s.yaw) * ease;
        s.pitch += (s.targetPitch - s.pitch) * ease;
        if (
          Math.abs(s.targetYaw - s.yaw) < 0.0012 &&
          Math.abs(s.targetPitch - s.pitch) < 0.0012
        ) {
          s.yaw = s.targetYaw;
          s.pitch = s.targetPitch;
          s.animatingToTarget = false;
        }
      } else if (!s.hasInteracted && !s.prefersReducedMotion && !s.isDragging) {
        // Very slow idle rotation that stops permanently on interaction
        s.yaw += 0.00032;
      }

      // Update ordered great-circle route draw range up to activeIndex
      const maxVerts = legEndVertexIndices[s.activeIndex] ?? 0;
      if (s.routeDrawProgress < 1) {
        s.routeDrawProgress = Math.min(1, s.routeDrawProgress + 0.035);
      }
      const drawCount = Math.max(
        0,
        Math.round(maxVerts * s.routeDrawProgress)
      );
      activeRouteGeo.setDrawRange(0, drawCount);

      // Update active pin highlight colors
      for (let i = 0; i < pinMeshes.length; i++) {
        const isSel = i === s.activeIndex;
        (pinMeshes[i].material as THREE.MeshBasicMaterial).color.setHex(
          isSel ? 0xf8cf86 : 0xe8a951
        );
        pinMeshes[i].scale.setScalar(isSel ? 1.28 : 1.0);
        (ringMeshes[i].material as THREE.MeshBasicMaterial).opacity = isSel
          ? 0.9
          : 0.32;
      }

      pitchGroup.rotation.x = s.pitch;
      yawGroup.rotation.y = s.yaw;
      pitchGroup.updateMatrixWorld(true);

      renderer.render(scene, camera);

      // Throttle React overlay label projection updates slightly while keeping smooth tracking
      frameCounter += 1;
      if (frameCounter % 2 === 0) {
        if (!s.showLabels) {
          setProjectedLabels((prev) => (prev.length === 0 ? prev : []));
        } else {
          const nextLabels: ProjectedStopLabel[] = [];
          for (let i = 0; i < stopLocalPositions.length; i++) {
            tempVec
              .copy(stopLocalPositions[i])
              .applyMatrix4(yawGroup.matrixWorld);
            const frontDot = tempVec.clone().normalize().dot(camDir);
            if (frontDot <= 0.14) continue;

            tempVec.project(camera);
            const sx = (tempVec.x * 0.5 + 0.5) * width;
            const sy = (-tempVec.y * 0.5 + 0.5) * height;
            const opacity = THREE.MathUtils.clamp(
              (frontDot - 0.14) / 0.28,
              0,
              1
            );

            nextLabels.push({
              index: i,
              id: stops[i].id,
              place: stops[i].place,
              x: sx,
              y: sy,
              opacity,
              isSelected: i === s.activeIndex,
            });
          }
          setProjectedLabels(nextLabels);
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerleave", onPointerLeave);

      sphereGeo.dispose();
      sphereMat.dispose();
      globeTex.dispose();
      faintRouteGeo.dispose();
      faintRouteMat.dispose();
      activeRouteGeo.dispose();
      activeRouteMat.dispose();
      pinGeo.dispose();
      ringGeo.dispose();
      pinMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      ringMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      cityDotGeo.dispose();
      cityDotMat.dispose();
      renderer.dispose();
    };
  }, [stops]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-square select-none touch-none ${className}`}
    >
      <div ref={canvasWrapRef} className="w-full h-full" />

      {/* Projected Lived Pin Labels in Site Serif (no mono) */}
      {showLabels &&
        projectedLabels.map((lbl) => {
          // Slight vertical stagger for Spain vs Germany so nearby European labels never overlap
          const yOffset = lbl.id === "spain" ? 10 : -11;
          return (
            <button
              key={lbl.id}
              type="button"
              onClick={() => {
                stateRef.current.hasInteracted = true;
                onSelectStop(lbl.index);
              }}
              style={{
                left: `${lbl.x}px`,
                top: `${lbl.y + yOffset}px`,
                opacity: lbl.opacity,
                transform:
                  yOffset < 0
                    ? "translate(-50%, -100%)"
                    : "translate(-50%, 0%)",
              }}
              className={`absolute z-10 whitespace-nowrap px-2 py-0.5 rounded font-serif text-sm sm:text-base leading-none transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber ${
                lbl.isSelected
                  ? "bg-amber text-night font-medium shadow-sm"
                  : "bg-night/85 text-cream border border-amber/40 hover:border-amber"
              }`}
            >
              {lbl.place}
            </button>
          );
        })}

      {/* Visited City Tooltip — Name Shown on Hover / Tap Only */}
      {hoveredCity && (
        <div
          aria-live="polite"
          style={{
            left: `${hoveredCity.x}px`,
            top: `${hoveredCity.y - 10}px`,
            transform: "translate(-50%, -100%)",
          }}
          className="pointer-events-none absolute z-20 whitespace-nowrap px-2.5 py-0.5 rounded bg-paperStock text-ink border border-ink/20 shadow-md font-serif text-sm leading-tight"
        >
          {hoveredCity.name}
        </div>
      )}
    </div>
  );
}
