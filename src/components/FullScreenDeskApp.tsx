"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useReducedMotion } from "framer-motion";
import { PORTFOLIO, DeskObjectId, DeskDoorItem } from "@/content/portfolio";
import { Volume2, VolumeX, Compass, ChevronDown, PenLine } from "lucide-react";
import LiveDeskOverlays from "./LiveDeskOverlays";
import MarginNotesOverlay, { MarginNoteKey } from "./MarginNotesOverlay";
import ZoomedScenePanels, { ViewportRect } from "./ZoomedScenePanels";
import MonitorDesktop, { DesktopAppId } from "./MonitorDesktop";
import ResumeView from "./ResumeView";
import PullChainIntro from "./PullChainIntro";
import LivePresenceBadge from "./LivePresenceBadge";
import KeycapDock, {
  KEYCAP_ITEMS,
  KeycapCode,
  KeycapItem,
  PaintedKeyboardGlow,
} from "./KeycapDock";
import { AmbientSoundEngine } from "./AmbientSoundEngine";
import { preloadPaintedGlobe3D } from "./preloadGlobe";
import {
  computeDeskPresence,
  getSavedModeOverride,
  saveModeOverride,
  useDeskPresence,
} from "@/lib/presence";

const VALID_DESKTOP_APPS = new Set<DesktopAppId>([
  "sentinel-id",
  "majorhub",
  "tolu",
  "homelab",
  "willtech",
  "built-after-5",
  "about",
  "resume-win",
  "contact",
  "notes",
  "trash",
]);

function asDesktopAppId(val: string | null | undefined): DesktopAppId | null {
  if (!val) return null;
  const v = val.trim().toLowerCase();
  if (v === "ba5") return "built-after-5";
  if (VALID_DESKTOP_APPS.has(v as DesktopAppId)) return v as DesktopAppId;
  return null;
}

function resolveSectionTarget(
  sectionRaw: string | null | undefined,
  projectRaw?: string | null
):
  | { kind: "desktop"; appId: DesktopAppId | null }
  | { kind: "globe" }
  | { kind: "resume" }
  | null {
  const s = (sectionRaw || "").trim().toLowerCase();
  const explicitApp = asDesktopAppId(projectRaw);

  if (s === "resume") return { kind: "resume" };
  if (s === "globe" || s === "travel" || s === "places") {
    return { kind: "globe" };
  }
  if (s === "projects" || s === "monitor" || s === "desktop") {
    return { kind: "desktop", appId: explicitApp ?? "sentinel-id" };
  }
  if (s === "sentinel-id") return { kind: "desktop", appId: "sentinel-id" };
  if (s === "majorhub" || s === "phone") {
    return { kind: "desktop", appId: "majorhub" };
  }
  if (s === "tolu" || s === "cyberdeck") {
    return { kind: "desktop", appId: "tolu" };
  }
  if (s === "homelab" || s === "zimaboard") {
    return { kind: "desktop", appId: "homelab" };
  }
  if (s === "willtech") return { kind: "desktop", appId: "willtech" };
  if (s === "ba5" || s === "built-after-5" || s === "hoodie") {
    return { kind: "desktop", appId: "built-after-5" };
  }
  if (s === "about" || s === "about_spot" || s === "mug") {
    return { kind: "desktop", appId: "about" };
  }
  if (s === "contact") return { kind: "desktop", appId: "contact" };
  if (
    s === "experience" ||
    s === "badge" ||
    s === "credentials" ||
    s === "frames"
  ) {
    return { kind: "desktop", appId: "resume-win" };
  }
  if (s === "notes" || s === "notebook" || s === "goals") {
    return { kind: "desktop", appId: "notes" };
  }
  if (s === "trash") return { kind: "desktop", appId: "trash" };
  return null;
}

type TimeMode = "night" | "day";
type IntroState = "dark" | "revealing" | "lit";

const SESSION_LIT_FLAG = "adrian_desk_v6_lit";
const NOTES_IDLE_SHOWN_FLAG = "adrian_desk_v7_notes_idle_shown";

function doorToNoteKeys(
  id: DeskObjectId,
  mode: "primary" | "focus" = "primary"
): MarginNoteKey[] {
  switch (id) {
    case "hoodie":
      return ["hoodie"];
    case "homelab":
      return mode === "focus" ? ["zimaboard", "pi"] : ["zimaboard"];
    case "about_spot":
      return ["about_spot"];
    case "monitor":
      return ["monitor"];
    case "badge":
      return ["badge"];
    case "globe":
      return ["globe"];
    case "notebook":
      return ["notebook"];
    default:
      return [];
  }
}

interface HotspotConfig {
  left: number;
  top: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  camX: number;
  camY: number;
  zoom: number;
  anchorX: number;
  anchorY: number;
  tooltipAlign?: "left" | "center" | "right";
}

const HOTSPOTS: Record<DeskObjectId, HotspotConfig> = {
  hoodie: {
    left: 2.0,
    top: 53.0,
    width: 21.5,
    height: 45.0,
    centerX: 13.0,
    centerY: 74.0,
    camX: 15.0,
    camY: 73.0,
    zoom: 2.15,
    anchorX: 0.28,
    anchorY: 0.54,
    tooltipAlign: "left",
  },
  frames: {
    left: 16.8,
    top: 14.0,
    width: 18.8,
    height: 12.8,
    centerX: 26.2,
    centerY: 20.4,
    camX: 26.2,
    camY: 21.0,
    zoom: 2.65,
    anchorX: 0.3,
    anchorY: 0.44,
    tooltipAlign: "center",
  },
  about_spot: {
    left: 25.5,
    top: 71.5,
    width: 12.4,
    height: 10.5,
    centerX: 31.8,
    centerY: 76.0,
    camX: 31.8,
    camY: 75.0,
    zoom: 2.85,
    anchorX: 0.28,
    anchorY: 0.56,
    tooltipAlign: "center",
  },
  homelab: {
    left: 25.2,
    top: 63.6,
    width: 8.3,
    height: 7.8,
    centerX: 35.0,
    centerY: 68.0,
    camX: 35.0,
    camY: 68.0,
    zoom: 2.75,
    anchorX: 0.27,
    anchorY: 0.52,
    tooltipAlign: "center",
  },
  badge: {
    left: 44.9,
    top: 62.3,
    width: 3.5,
    height: 9.2,
    centerX: 46.5,
    centerY: 67.0,
    camX: 46.5,
    camY: 66.8,
    zoom: 3.2,
    anchorX: 0.27,
    anchorY: 0.52,
    tooltipAlign: "center",
  },
  monitor: {
    left: 37.2,
    top: 42.5,
    width: 25.6,
    height: 19.8,
    centerX: 50.0,
    centerY: 52.5,
    camX: 50.0,
    camY: 52.7,
    zoom: 3.15,
    anchorX: 0.5,
    anchorY: 0.49,
    tooltipAlign: "center",
  },
  phone: {
    left: 65.7,
    top: 61.5,
    width: 4.8,
    height: 12.6,
    centerX: 68.1,
    centerY: 67.8,
    camX: 68.1,
    camY: 67.8,
    zoom: 3.85,
    anchorX: 0.3,
    anchorY: 0.52,
    tooltipAlign: "center",
  },
  notebook: {
    left: 62.0,
    top: 74.5,
    width: 12.8,
    height: 9.8,
    centerX: 68.4,
    centerY: 79.2,
    camX: 68.4,
    camY: 79.0,
    zoom: 2.85,
    anchorX: 0.72,
    anchorY: 0.56,
    tooltipAlign: "center",
  },
  globe: {
    left: 71.4,
    top: 53.6,
    width: 8.0,
    height: 17.8,
    centerX: 75.4,
    centerY: 60.75,
    camX: 75.4,
    camY: 60.75,
    zoom: 3.8,
    anchorX: 0.72,
    anchorY: 0.56,
    tooltipAlign: "center",
  },
  mug: {
    left: 75.2,
    top: 71.8,
    width: 5.4,
    height: 10.0,
    centerX: 79.5,
    centerY: 78.0,
    camX: 79.5,
    camY: 77.5,
    zoom: 2.85,
    anchorX: 0.73,
    anchorY: 0.56,
    tooltipAlign: "right",
  },
  camera: {
    left: 79.9,
    top: 59.8,
    width: 5.5,
    height: 18.0,
    centerX: 82.5,
    centerY: 67.0,
    camX: 82.5,
    camY: 67.0,
    zoom: 2.95,
    anchorX: 0.73,
    anchorY: 0.52,
    tooltipAlign: "right",
  },
};

const TOP_BAR_H = 48;

export default function FullScreenDeskApp() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  // Signature Pull-Chain Intro State ("dark" -> "revealing" -> "lit"); /desktop starts directly in lit desktop mode
  const [introState, setIntroState] = useState<IntroState>("lit");
  const [chainMounted, setChainMounted] = useState<boolean>(false);
  const [aliveStarted, setAliveStarted] = useState<boolean>(true);
  const [showOnceHint, setShowOnceHint] = useState<boolean>(false);

  const [timeMode, setTimeMode] = useState<TimeMode>("night");
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [tabHidden, setTabHidden] = useState<boolean>(false);
  const presence = useDeskPresence(tabHidden);

  const [hoveredId, setHoveredId] = useState<DeskObjectId | null>(null);
  const [hoveredNoteKeys, setHoveredNoteKeys] = useState<MarginNoteKey[]>([]);
  const [notesPinnedOn, setNotesPinnedOn] = useState<boolean>(false);
  const [notesIdlePreview, setNotesIdlePreview] = useState<boolean>(false);
  const [activeDoorId, setActiveDoorId] = useState<DeskObjectId | null>(null);
  const [pressedKey, setPressedKey] = useState<KeycapCode | null>(null);
  const [panelSettled, setPanelSettled] = useState<boolean>(false);
  const [panelClosing, setPanelClosing] = useState<boolean>(false);
  const [globeExpanded, setGlobeExpanded] = useState<boolean>(false);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [isEmbedded, setIsEmbedded] = useState<boolean>(false);
  const [desktopOpen, setDesktopOpen] = useState<boolean>(true);
  const [initialDesktopApp, setInitialDesktopApp] =
    useState<DesktopAppId | null>(null);
  const [desktopNavSignal, setDesktopNavSignal] = useState<
    { appId: DesktopAppId | null; nonce: number } | undefined
  >(undefined);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );

  // Progressive 4000w high-res image upgrade preloaded in idle time & on hover so zoom is sharp
  const [want4000w, setWant4000w] = useState<boolean>(false);
  const [cameraMoving, setCameraMoving] = useState<boolean>(false);
  const [lampFocused, setLampFocused] = useState<boolean>(false);
  const [loaded4000, setLoaded4000] = useState<{
    nightOn: boolean;
    nightOff: boolean;
    day: boolean;
  }>({ nightOn: false, nightOff: false, day: false });

  // Viewport & Mobile Panning state
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: 1440,
    h: 900,
  });
  const [mobilePanX, setMobilePanX] = useState<number>(50);
  const [cursorNorm, setCursorNorm] = useState<{ x: number; y: number }>({
    x: 0.5,
    y: 0.55,
  });
  const [toluSpeechIdx, setToluSpeechIdx] = useState<number | null>(null);
  const [toluEaster, setToluEaster] = useState<{
    mood: "normal" | "perk" | "smile";
    text: string | null;
    key: number;
  }>({ mood: "normal", text: null, key: 0 });

  const soundEngineRef = useRef<AmbientSoundEngine | null>(null);
  const nightOffBaseRef = useRef<HTMLPictureElement | null>(null);
  const nightOnRevealRef = useRef<HTMLDivElement | null>(null);
  const lampBloomRef = useRef<HTMLDivElement | null>(null);
  const programmaticFocusRef = useRef<boolean>(false);
  const revealRafRef = useRef<number>(0);
  const doorButtonRefs = useRef<
    Partial<Record<DeskObjectId, HTMLButtonElement | null>>
  >({});
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keyPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingHShortcutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByPendingHRef = useRef<boolean>(false);
  const phraseBufferRef = useRef<{ text: string; updatedAt: number }>({
    text: "",
    updatedAt: 0,
  });
  const toluTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toluEasterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const jarvisZoomTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panDragRef = useRef<{
    active: boolean;
    startX: number;
    startPan: number;
    moved: boolean;
  }>({ active: false, startX: 0, startPan: 50, moved: false });

  const isMobile = viewport.w < 768;
  const isNight = timeMode === "night";
  const isLampLit = isNight && lampOn && introState !== "dark";
  const introBlocking = introState === "dark" && !resumeOpen;
  const overlaysPaused =
    prefersReducedMotion || tabHidden || resumeOpen || !aliveStarted;

  // Measure viewport
  useEffect(() => {
    const updateSize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Skip intro immediately on second visit in same session, or when opening a deep link (#projects, #resume, etc.)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const rawHash = window.location.hash.replace(/^#/, "").trim();
    const params = new URLSearchParams(window.location.search);
    const revealParam = params.get("reveal");
    if (revealParam !== null) {
      const t = Math.max(0, Math.min(1, Number(revealParam)));
      const eased = 1 - Math.pow(1 - t, 3);
      setIntroState("revealing");
      const applyStaticMask = () => {
        const inner = eased * 96;
        const mid = eased * 98 + 4;
        const outer = eased * 96 + 12;
        const mask = `radial-gradient(circle at 32.5% 38%, rgba(0,0,0,1) ${inner.toFixed(
          1
        )}%, rgba(0,0,0,0.48) ${mid.toFixed(1)}%, rgba(0,0,0,0) ${outer.toFixed(
          1
        )}%)`;
        if (nightOffBaseRef.current) {
          const b = 0.085 + Math.pow(t, 1.35) * 0.915;
          nightOffBaseRef.current.style.filter = `brightness(${b.toFixed(3)}) contrast(1.04)`;
        }
        if (nightOnRevealRef.current) {
          nightOnRevealRef.current.style.webkitMaskImage = mask;
          nightOnRevealRef.current.style.maskImage = mask;
        }
        if (lampBloomRef.current) {
          const bloomAlpha = Math.sin(t * Math.PI) * 0.45;
          const bloomRadius = 10 + eased * 82;
          lampBloomRef.current.style.opacity = bloomAlpha.toFixed(3);
          lampBloomRef.current.style.background = `radial-gradient(circle at 32.5% 38%, rgba(244,188,102,0.78) 0%, rgba(232,169,81,0.3) ${(
            bloomRadius * 0.55
          ).toFixed(1)}%, transparent ${bloomRadius.toFixed(1)}%)`;
        }
      };
      setTimeout(applyStaticMask, 120);
      return;
    }

    const forcePull = params.has("pull") || params.get("intro") === "1";
    const queryMode = params.get("mode");
    if (params.get("notes") === "1") {
      setNotesPinnedOn(true);
    }
    const queryPressKey = params.get("pressKey");
    if (queryPressKey) {
      const matchedKey = KEYCAP_ITEMS.find(
        (k) => k.code.toLowerCase() === queryPressKey.toLowerCase()
      );
      if (matchedKey) {
        setPressedKey(matchedKey.code);
      }
    }
    const savedOverride = getSavedModeOverride();
    const initialPresence = computeDeskPresence(new Date());
    const resolvedMode: TimeMode =
      queryMode === "day" || queryMode === "night"
        ? queryMode
        : savedOverride ?? initialPresence.clockDefaultMode;

    setTimeMode(resolvedMode);

    let seenInSession = false;
    if (!forcePull) {
      try {
        seenInSession = sessionStorage.getItem(SESSION_LIT_FLAG) === "1";
      } catch {
        seenInSession = false;
      }
    }

    const forceLit =
      params.get("embedded") === "1" ||
      params.get("lit") === "1" ||
      params.get("notes") === "1" ||
      Boolean(queryPressKey);

    if (params.get("embedded") === "1") {
      setIsEmbedded(true);
    }

    // Pull-chain intro plays ONLY in night mode; in day mode (9-5 ET weekday or saved override) scene starts lit by sunlight
    if (
      (resolvedMode === "day" && !forcePull) ||
      (forceLit && !forcePull) ||
      rawHash.length > 0 ||
      seenInSession
    ) {
      setIntroState("lit");
      setChainMounted(false);
      setAliveStarted(true);
    }
  }, []);

  // One-time 8s idle preview of all margin notes on first visit (then fades after 4s)
  useEffect(() => {
    if (
      isEmbedded ||
      !aliveStarted ||
      introState !== "lit" ||
      activeDoorId ||
      resumeOpen ||
      tabHidden ||
      notesPinnedOn
    ) {
      return;
    }

    let alreadyShown = false;
    try {
      alreadyShown = window.localStorage.getItem(NOTES_IDLE_SHOWN_FLAG) === "1";
    } catch {
      alreadyShown = false;
    }
    if (alreadyShown) return;

    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let fadeTimer: ReturnType<typeof setTimeout> | null = null;
    let triggered = false;

    const scheduleIdle = () => {
      if (triggered) return;
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        triggered = true;
        try {
          window.localStorage.setItem(NOTES_IDLE_SHOWN_FLAG, "1");
        } catch {}
        setNotesIdlePreview(true);
        fadeTimer = setTimeout(() => {
          setNotesIdlePreview(false);
        }, 4000);
      }, 8000);
    };

    scheduleIdle();

    const onActivity = () => {
      if (!triggered) {
        scheduleIdle();
      }
    };

    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, [
    activeDoorId,
    aliveStarted,
    introState,
    isEmbedded,
    notesPinnedOn,
    resumeOpen,
    tabHidden,
  ]);

  // Warm 4000w high-res painting in background once scene is lit so zoom lands razor-sharp (skipped in ?embedded=1 mode)
  useEffect(() => {
    if (isEmbedded || !aliveStarted || want4000w) return;
    const t = setTimeout(() => setWant4000w(true), 1200);
    return () => clearTimeout(t);
  }, [aliveStarted, isEmbedded, want4000w]);

  // Dynamic lamp favicon: glowing warm lamp in night mode (when lamp is on), unlit lamp in day mode / lamp off
  useEffect(() => {
    if (typeof document === "undefined") return;
    const href =
      isNight && lampOn ? "/favicon-night.svg" : "/favicon-day.svg";
    let links = Array.from(
      document.querySelectorAll<HTMLLinkElement>("link[rel*='icon']")
    );
    if (links.length === 0) {
      const link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      document.head.appendChild(link);
      links = [link];
    }
    for (const link of links) {
      link.type = "image/svg+xml";
      link.href = href;
    }
  }, [isNight, lampOn]);

  // Pause overlays & audio when browser tab is hidden
  useEffect(() => {
    const onVis = () => {
      const hidden = document.hidden;
      setTabHidden(hidden);
      soundEngineRef.current?.setTabHidden(hidden);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Cleanup audio, timers, & rAF on unmount
  useEffect(() => {
    return () => {
      soundEngineRef.current?.dispose();
      if (revealRafRef.current) cancelAnimationFrame(revealRafRef.current);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (keyPressTimerRef.current) clearTimeout(keyPressTimerRef.current);
      if (pendingHShortcutRef.current) clearTimeout(pendingHShortcutRef.current);
      if (toluTimerRef.current) clearTimeout(toluTimerRef.current);
      if (toluEasterTimerRef.current) clearTimeout(toluEasterTimerRef.current);
      if (jarvisZoomTimerRef.current) clearTimeout(jarvisZoomTimerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  const markSessionLit = () => {
    try {
      sessionStorage.setItem(SESSION_LIT_FLAG, "1");
    } catch {}
  };

  // Triggered when pull-chain clicks on: 900ms power3.out radial mask reveal from lamp shade (32.5%, 38%)
  const handleTriggerLampReveal = useCallback(() => {
    markSessionLit();
    setTimeMode("night");
    setLampOn(true);

    if (prefersReducedMotion) {
      setIntroState("lit");
      setChainMounted(false);
      setAliveStarted(true);
      setShowOnceHint(true);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      hintTimerRef.current = setTimeout(() => setShowOnceHint(false), 6000);
      return;
    }

    setIntroState("revealing");
    const start = performance.now();
    const duration = 900;

    const animateMask = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // power3.out easing: 1 - (1 - t)^3
      const eased = 1 - Math.pow(1 - t, 3);

      const inner = eased * 96;
      const mid = eased * 98 + 4;
      const outer = eased * 96 + 12;
      const mask = `radial-gradient(circle at 32.5% 38%, rgba(0,0,0,1) ${inner.toFixed(
        1
      )}%, rgba(0,0,0,0.48) ${mid.toFixed(1)}%, rgba(0,0,0,0) ${outer.toFixed(
        1
      )}%)`;

      if (nightOffBaseRef.current) {
        const b = 0.085 + Math.pow(t, 1.35) * 0.915;
        nightOffBaseRef.current.style.filter = `brightness(${b.toFixed(
          3
        )}) contrast(1.04)`;
      }

      if (nightOnRevealRef.current) {
        nightOnRevealRef.current.style.webkitMaskImage = mask;
        nightOnRevealRef.current.style.maskImage = mask;
      }

      if (lampBloomRef.current) {
        const bloomAlpha = Math.sin(t * Math.PI) * 0.42;
        const bloomRadius = 8 + eased * 85;
        lampBloomRef.current.style.opacity = bloomAlpha.toFixed(3);
        lampBloomRef.current.style.background = `radial-gradient(circle at 32.5% 38%, rgba(244,188,102,0.75) 0%, rgba(232,169,81,0.28) ${(
          bloomRadius * 0.55
        ).toFixed(1)}%, transparent ${bloomRadius.toFixed(1)}%)`;
      }

      if (t < 1) {
        revealRafRef.current = requestAnimationFrame(animateMask);
      } else {
        if (nightOffBaseRef.current) {
          nightOffBaseRef.current.style.filter = "brightness(1)";
        }
        if (nightOnRevealRef.current) {
          nightOnRevealRef.current.style.webkitMaskImage = "none";
          nightOnRevealRef.current.style.maskImage = "none";
        }
        if (lampBloomRef.current) {
          lampBloomRef.current.style.opacity = "0";
        }
        setIntroState("lit");
        setAliveStarted(true);
        setShowOnceHint(true);
        if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
        hintTimerRef.current = setTimeout(() => setShowOnceHint(false), 6500);
      }
    };

    revealRafRef.current = requestAnimationFrame(animateMask);
  }, [prefersReducedMotion]);

  // After pull-chain finishes retracting (or instant reduced-motion press), move focus to first desk object
  const handleChainFullyRetracted = useCallback(() => {
    setChainMounted(false);
    requestAnimationFrame(() => {
      const firstDoorId = PORTFOLIO.doors[0]?.id;
      if (firstDoorId) {
        programmaticFocusRef.current = true;
        doorButtonRefs.current[firstDoorId]?.focus();
        setTimeout(() => {
          programmaticFocusRef.current = false;
        }, 80);
      }
    });
  }, []);

  const toggleSound = () => {
    if (!soundEngineRef.current) {
      soundEngineRef.current = new AmbientSoundEngine();
    }
    setSoundOn((prev) => {
      const next = !prev;
      if (next) {
        soundEngineRef.current?.start();
      } else {
        soundEngineRef.current?.stop();
      }
      return next;
    });
  };

  const handleSelectTimeMode = useCallback((mode: TimeMode) => {
    setTimeMode(mode);
    saveModeOverride(mode);
    if (mode === "day") {
      markSessionLit();
      setIntroState("lit");
      setChainMounted(false);
      setAliveStarted(true);
    } else {
      setLampOn(true);
    }
  }, []);

  const toggleLamp = () => {
    if (timeMode === "day") {
      handleSelectTimeMode("night");
      soundEngineRef.current?.playLampClick(true);
      return;
    }
    setLampOn((prev) => {
      const next = !prev;
      soundEngineRef.current?.playLampClick(next);
      return next;
    });
  };

  const triggerToluTalk = useCallback(() => {
    if (toluTimerRef.current) clearTimeout(toluTimerRef.current);
    setToluSpeechIdx((prev) =>
      prev === null
        ? 0
        : (prev + 1) % PORTFOLIO.homelabSpec.toluLines.length
    );
    toluTimerRef.current = setTimeout(() => {
      setToluSpeechIdx(null);
    }, 4500);
  }, []);

  const openDoor = useCallback(
    (id: DeskObjectId, updateHash = true) => {
      markSessionLit();
      setIntroState("lit");
      setChainMounted(false);
      setAliveStarted(true);
      setShowOnceHint(false);
      setShortcutsOpen(false);
      setResumeOpen(false);
      setHoveredId(null);
      setHoveredNoteKeys([]);
      setNotesIdlePreview(false);
      setWant4000w(true);

      if (id === "globe") {
        preloadPaintedGlobe3D();
      }

      if (id === "monitor") {
        openDesktopApp("sentinel-id", updateHash ? "projects" : undefined);
        return;
      }

      const door = PORTFOLIO.doors.find((d) => d.id === id);
      if (updateHash && door && typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${door.hash}`);
      }

      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setPanelClosing(false);
      setActiveDoorId(id);

      const instantEmbedded =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("embedded") === "1";

      if (prefersReducedMotion || instantEmbedded) {
        setCameraMoving(false);
        setPanelSettled(true);
        setGlobeExpanded(id === "globe");
      } else {
        setCameraMoving(true);
        setPanelSettled(false);
        setGlobeExpanded(false);
        settleTimerRef.current = setTimeout(() => {
          setCameraMoving(false);
          setPanelSettled(true);
          if (id === "globe") {
            setGlobeExpanded(true);
          }
        }, 700);
      }
    },
    [prefersReducedMotion]
  );

  const closeDoor = useCallback(
    (restoreFocus = true) => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      const prevDoor = activeDoorId;
      setShortcutsOpen(false);

      if (typeof window !== "undefined" && window.location.hash) {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      }

      const finishZoomOut = () => {
        setPanelClosing(false);
        setActiveDoorId(null);
        setPanelSettled(false);
        setGlobeExpanded(false);
        if (!prefersReducedMotion) {
          setCameraMoving(true);
          settleTimerRef.current = setTimeout(() => {
            setCameraMoving(false);
          }, 710);
        }
        if (restoreFocus && prevDoor) {
          requestAnimationFrame(() => {
            doorButtonRefs.current[prevDoor]?.focus();
          });
        }
      };

      // Paper-slide reverse (280ms) before camera zooms out; instant if reduced motion or mid-zoom
      if (!prefersReducedMotion && panelSettled && !panelClosing) {
        setPanelClosing(true);
        if (activeDoorId === "globe") {
          setGlobeExpanded(false);
        }
        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
        closeTimerRef.current = setTimeout(() => {
          closeTimerRef.current = null;
          finishZoomOut();
        }, 280);
      } else {
        if (closeTimerRef.current) {
          clearTimeout(closeTimerRef.current);
          closeTimerRef.current = null;
        }
        finishZoomOut();
      }
    },
    [activeDoorId, panelClosing, panelSettled, prefersReducedMotion]
  );

  // "Resume view" always skips the pull-chain intro
  const openResumeView = useCallback(() => {
    markSessionLit();
    setIntroState("lit");
    setChainMounted(false);
    setAliveStarted(true);
    setShortcutsOpen(false);
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setPanelClosing(false);
    setActiveDoorId(null);
    setPanelSettled(false);
    setGlobeExpanded(false);
    setResumeOpen(true);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "#resume");
    }
  }, []);

  const closeResumeView = useCallback(() => {
    setResumeOpen(false);
    setDesktopOpen(true);
    if (typeof window !== "undefined" && window.location.hash === "#resume") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#projects`
      );
    }
  }, []);

  // Deep-link URL hash sync (#projects, #sentinel-id, #about, #contact, #resume, etc.)
  const openDesktopApp = useCallback(
    (appId: DesktopAppId | null, hashToSet?: string) => {
      markSessionLit();
      setIntroState("lit");
      setChainMounted(false);
      setAliveStarted(true);
      setResumeOpen(false);
      setActiveDoorId(null);
      setGlobeExpanded(false);
      setInitialDesktopApp(appId);
      setDesktopNavSignal({ appId, nonce: Date.now() + Math.random() });
      setDesktopOpen(true);
      if (hashToSet && typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${hashToSet}`);
      }
    },
    []
  );

  useEffect(() => {
    const applyHash = () => {
      const params = new URLSearchParams(window.location.search);
      const embedded = params.get("embedded") === "1";
      const raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
      if (!raw) {
        if (!embedded) {
          openDesktopApp("sentinel-id");
        }
        return;
      }
      const target = resolveSectionTarget(raw, null);
      if (target) {
        if (target.kind === "resume") {
          setDesktopOpen(false);
          openResumeView();
          return;
        }
        if (target.kind === "globe") {
          setDesktopOpen(false);
          openDoor("globe", false);
          return;
        }
        openDesktopApp(target.appId);
        return;
      }
      const matched = PORTFOLIO.doors.find(
        (d) => d.hash.toLowerCase() === raw || d.id.toLowerCase() === raw
      );
      if (matched) {
        if (matched.id === "globe") {
          setDesktopOpen(false);
          openDoor("globe", false);
        } else {
          const fallbackTarget = resolveSectionTarget(matched.hash, null);
          openDesktopApp(
            fallbackTarget?.kind === "desktop"
              ? fallbackTarget.appId
              : "sentinel-id"
          );
        }
      }
    };

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [openDesktopApp, openDoor, openResumeView]);

  // Embedded 3D monitor bridge (?embedded=1&section=... + live postMessage from /room)
  const navigateFromRoom = useCallback(
    (sectionRaw: string | null | undefined, projectRaw?: string | null) => {
      const target = resolveSectionTarget(sectionRaw, projectRaw);
      if (target?.kind === "resume") {
        setDesktopOpen(false);
        openResumeView();
        return;
      }
      if (target?.kind === "globe") {
        setDesktopOpen(false);
        openDoor("globe", false);
        return;
      }
      const resolvedApp =
        target?.kind === "desktop"
          ? target.appId
          : asDesktopAppId(projectRaw);
      openDesktopApp(resolvedApp);
    },
    [openDesktopApp, openDoor, openResumeView]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("embedded") !== "1") return;

    const initialSection = params.get("section");
    const initialProject = params.get("project");
    const hasHash = window.location.hash.replace(/^#/, "").trim().length > 0;
    if (initialSection || initialProject || !hasHash) {
      navigateFromRoom(initialSection || "projects", initialProject);
    }

    const notifyReady = () => {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage(
            { adrianRoom: "ready" },
            window.location.origin
          );
        }
      } catch {}
    };
    const readyTimer = setTimeout(notifyReady, 60);

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data;
      if (!data || typeof data !== "object") return;
      if (data.adrianRoom === "navigate") {
        navigateFromRoom(data.section, data.project);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      clearTimeout(readyTimer);
      window.removeEventListener("message", onMessage);
    };
  }, [navigateFromRoom]);

  const stepDoor = useCallback(
    (dir: -1 | 1) => {
      if (!activeDoorId) return;
      const idx = PORTFOLIO.doors.findIndex((d) => d.id === activeDoorId);
      if (idx < 0) return;
      const nextIdx =
        (idx + dir + PORTFOLIO.doors.length) % PORTFOLIO.doors.length;
      openDoor(PORTFOLIO.doors[nextIdx].id, true);
    },
    [activeDoorId, openDoor]
  );

  const flashKeycapPress = useCallback((code: KeycapCode) => {
    if (keyPressTimerRef.current) clearTimeout(keyPressTimerRef.current);
    setPressedKey(code);
    soundEngineRef.current?.playKeycapThock();
    keyPressTimerRef.current = setTimeout(() => {
      setPressedKey(null);
    }, 90);
  }, []);

  const handleActivateKeycap = useCallback(
    (item: KeycapItem) => {
      flashKeycapPress(item.code);
      if (item.code === "Esc") {
        if (shortcutsOpen) {
          setShortcutsOpen(false);
        } else if (resumeOpen) {
          closeResumeView();
        } else if (activeDoorId) {
          closeDoor(true);
        }
        return;
      }
      if (item.doorId) {
        openDoor(item.doorId, true);
      }
    },
    [
      activeDoorId,
      closeDoor,
      closeResumeView,
      flashKeycapPress,
      openDoor,
      resumeOpen,
      shortcutsOpen,
    ]
  );

  // Global keyboard controls & keycap dock shortcuts (ignores text inputs & coordinates with "hey ..." phrases)
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      ) {
        return true;
      }
      return false;
    };

    const PHRASES = ["hey tolu", "hey jarvis"] as const;

    const onKeyDown = (e: KeyboardEvent) => {
      if ((desktopOpen || (isEmbedded && activeDoorId !== "globe")) && !resumeOpen) {
        return;
      }
      if (isTypingTarget(e.target)) return;

      if (
        e.key === "Escape" ||
        e.key === "Esc" ||
        e.code === "Escape"
      ) {
        phraseBufferRef.current = { text: "", updatedAt: 0 };
        if (pendingHShortcutRef.current) {
          clearTimeout(pendingHShortcutRef.current);
          pendingHShortcutRef.current = null;
        }
        flashKeycapPress("Esc");
        if (shortcutsOpen) {
          e.preventDefault();
          setShortcutsOpen(false);
          return;
        }
        if (resumeOpen) {
          e.preventDefault();
          closeResumeView();
          return;
        }
        if (activeDoorId) {
          e.preventDefault();
          if (isEmbedded) {
            // Inside the 3D monitor, Esc returns to the main Projects desktop (or exits monitor if already on Projects root)
            if (activeDoorId !== "monitor") {
              setSelectedProjectId(null);
              openDoor("monitor", false);
            } else {
              try {
                window.parent?.postMessage(
                  { adrianRoom: "leave" },
                  window.location.origin
                );
              } catch {}
            }
          } else {
            closeDoor(true);
          }
        }
        return;
      }

      if (activeDoorId && !resumeOpen) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepDoor(-1);
          return;
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          stepDoor(1);
          return;
        }
      }

      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.repeat ||
        introBlocking ||
        resumeOpen
      ) {
        return;
      }

      if (e.key.length === 1) {
        const ch = e.key.toLowerCase();
        const now = performance.now();
        const prev =
          phraseBufferRef.current.updatedAt === 0 ||
          now - phraseBufferRef.current.updatedAt > 4500
            ? ""
            : phraseBufferRef.current.text;
        const stream = (prev + ch).slice(-24);

        let matchedPrefix = "";
        const maxLen = Math.min(stream.length, 16);
        for (let len = maxLen; len >= 1; len--) {
          const suffix = stream.slice(-len);
          if (PHRASES.some((p) => p.startsWith(suffix))) {
            matchedPrefix = suffix;
            break;
          }
        }

        if (matchedPrefix.length > 0) {
          phraseBufferRef.current = { text: stream, updatedAt: now };

          // If user just typed 'h', wait 550ms to see if 'e' ("hey...") follows before firing Homelab shortcut.
          // Crucially, do NOT clear phraseBufferRef on timeout so slower typists typing 'e' next still match "he".
          if (matchedPrefix === "h") {
            openedByPendingHRef.current = false;
            if (pendingHShortcutRef.current) {
              clearTimeout(pendingHShortcutRef.current);
            }
            pendingHShortcutRef.current = setTimeout(() => {
              pendingHShortcutRef.current = null;
              if (phraseBufferRef.current.text.endsWith("h")) {
                const homelabKey = KEYCAP_ITEMS.find((k) => k.code === "H");
                if (homelabKey) {
                  openedByPendingHRef.current = true;
                  handleActivateKeycap(homelabKey);
                }
              }
            }, 550);
            return;
          }

          // 'he...' confirmed: cancel pending 'H' shortcut (or undo premature 'H' zoom for slow typists)
          if (pendingHShortcutRef.current) {
            clearTimeout(pendingHShortcutRef.current);
            pendingHShortcutRef.current = null;
          }
          if (openedByPendingHRef.current) {
            openedByPendingHRef.current = false;
            closeDoor(false);
          }

          if (matchedPrefix === "hey tolu") {
            phraseBufferRef.current = { text: "", updatedAt: 0 };
            setToluSpeechIdx(null);
            setToluEaster({
              mood: "perk",
              text: "still learning my name, try 'hey jarvis' for now",
              key: Date.now(),
            });
            if (toluEasterTimerRef.current) {
              clearTimeout(toluEasterTimerRef.current);
            }
            toluEasterTimerRef.current = setTimeout(() => {
              setToluEaster((prevEaster) => ({
                ...prevEaster,
                mood: "normal",
                text: null,
              }));
            }, 5200);
            return;
          }

          if (matchedPrefix === "hey jarvis") {
            phraseBufferRef.current = { text: "", updatedAt: 0 };
            setToluSpeechIdx(null);
            setToluEaster({
              mood: "smile",
              text: "I'm here. Want to see what runs me?",
              key: Date.now(),
            });
            if (toluEasterTimerRef.current) {
              clearTimeout(toluEasterTimerRef.current);
            }
            toluEasterTimerRef.current = setTimeout(() => {
              setToluEaster((prevEaster) => ({
                ...prevEaster,
                mood: "normal",
                text: null,
              }));
            }, 5600);

            if (jarvisZoomTimerRef.current) {
              clearTimeout(jarvisZoomTimerRef.current);
            }
            const zoomDelay = prefersReducedMotion ? 0 : 620;
            jarvisZoomTimerRef.current = setTimeout(() => {
              openDoor("homelab", true);
            }, zoomDelay);
            return;
          }

          return;
        }

        // Not part of "hey tolu" / "hey jarvis"
        openedByPendingHRef.current = false;
        phraseBufferRef.current = { text: stream, updatedAt: now };
        if (pendingHShortcutRef.current) {
          clearTimeout(pendingHShortcutRef.current);
          pendingHShortcutRef.current = null;
        }

        const matchedKey = KEYCAP_ITEMS.find(
          (k) => k.code.length === 1 && k.code.toLowerCase() === ch
        );
        if (matchedKey) {
          e.preventDefault();
          handleActivateKeycap(matchedKey);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeDoorId,
    closeDoor,
    closeResumeView,
    desktopOpen,
    flashKeycapPress,
    handleActivateKeycap,
    introBlocking,
    isEmbedded,
    openDoor,
    prefersReducedMotion,
    resumeOpen,
    shortcutsOpen,
    stepDoor,
  ]);

  /* =========================================================================
     FULL-BLEED 16:9 STAGE (COVER) & CAMERA TRANSFORM MATH
  ========================================================================= */
  const areaW = Math.max(320, viewport.w);
  const areaH = Math.max(320, viewport.h);

  const cameraLayout = useMemo(() => {
    if (isMobile) {
      const baseH = Math.max(areaH, Math.round((areaW * 9) / 16));
      const baseW = Math.round((baseH * 16) / 9);

      if (activeDoorId) {
        const spot = HOTSPOTS[activeDoorId];
        const z = 1.42;
        const tx = areaW * 0.5 - (spot.centerX / 100) * baseW * z;
        const ty = TOP_BAR_H + (areaH - TOP_BAR_H) * 0.22 - (spot.centerY / 100) * baseH * z;
        return {
          stageW: baseW,
          stageH: baseH,
          tx,
          ty,
          scale: z,
        };
      }

      const rawTx = areaW * 0.5 - (mobilePanX / 100) * baseW;
      const minTx = Math.min(0, areaW - baseW);
      const tx = Math.max(minTx, Math.min(0, rawTx));
      const ty = Math.round((areaH - baseH) * 0.5);

      return {
        stageW: baseW,
        stageH: baseH,
        tx,
        ty,
        scale: 1,
      };
    }

    // Full-bleed cover sizing: fills 100% of viewport width AND height with zero letterbox bars
    const fitByWidthH = (areaW * 9) / 16;
    const stageW = fitByWidthH >= areaH ? areaW : (areaH * 16) / 9;
    const stageH = (stageW * 9) / 16;

    if (!activeDoorId) {
      return {
        stageW,
        stageH,
        tx: (areaW - stageW) / 2,
        ty: (areaH - stageH) / 2,
        scale: 1,
      };
    }

    const spot = HOTSPOTS[activeDoorId];
    const z = spot.zoom;
    const rawTx = areaW * spot.anchorX - (spot.camX / 100) * stageW * z;
    const rawTy = areaH * spot.anchorY - (spot.camY / 100) * stageH * z;

    const minTx = areaW - stageW * z;
    const maxTx = 0;
    const minTy = areaH - stageH * z;
    const maxTy = 0;

    return {
      stageW,
      stageH,
      tx: Math.max(minTx, Math.min(maxTx, rawTx)),
      ty: Math.max(minTy, Math.min(maxTy, rawTy)),
      scale: z,
    };
  }, [activeDoorId, areaH, areaW, isMobile, mobilePanX]);

  const projectStageBox = useCallback(
    (
      leftPct: number,
      topPct: number,
      wPct: number,
      hPct: number
    ): ViewportRect => {
      const { stageW, stageH, tx, ty, scale } = cameraLayout;
      return {
        left: tx + (leftPct / 100) * stageW * scale,
        top: ty + (topPct / 100) * stageH * scale,
        width: (wPct / 100) * stageW * scale,
        height: (hPct / 100) * stageH * scale,
      };
    },
    [cameraLayout]
  );

  const monitorScreenRect = useMemo(
    () => projectStageBox(37.8, 43.6, 24.4, 18.2),
    [projectStageBox]
  );

  const phoneScreenRect = useMemo(
    () => projectStageBox(66.55, 62.4, 3.35, 10.2),
    [projectStageBox]
  );

  const globeOriginRect = useMemo(
    () => projectStageBox(71.6, 54.0, 7.6, 13.5),
    [projectStageBox]
  );

  const handleStagePointerDown = (e: React.PointerEvent) => {
    if (!isMobile || activeDoorId || introBlocking) return;
    panDragRef.current = {
      active: true,
      startX: e.clientX,
      startPan: mobilePanX,
      moved: false,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent) => {
    const relX =
      (e.clientX - cameraLayout.tx) /
      (cameraLayout.stageW * cameraLayout.scale);
    const relY =
      (e.clientY - cameraLayout.ty) /
      (cameraLayout.stageH * cameraLayout.scale);
    if (relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1) {
      setCursorNorm({ x: relX, y: relY });
    }

    if (isMobile && panDragRef.current.active && !activeDoorId) {
      const dx = e.clientX - panDragRef.current.startX;
      if (Math.abs(dx) > 6) {
        panDragRef.current.moved = true;
      }
      const panDeltaPct = (-dx / cameraLayout.stageW) * 100;
      const nextPan = Math.max(
        16,
        Math.min(84, panDragRef.current.startPan + panDeltaPct)
      );
      setMobilePanX(nextPan);
    }
  };

  const handleStagePointerUp = () => {
    panDragRef.current.active = false;
    setTimeout(() => {
      panDragRef.current.moved = false;
    }, 0);
  };

  const activeHoverSpot = hoveredId ? HOTSPOTS[hoveredId] : null;
  const activePaintBgUrl = !isNight
    ? "/scene/desk-day-2600.webp"
    : lampOn
    ? "/scene/desk-night-on-2600.webp"
    : "/scene/desk-night-off-2600.webp";

  const toluSpeechLine =
    toluEaster.text ??
    (toluSpeechIdx !== null
      ? PORTFOLIO.homelabSpec.toluLines[toluSpeechIdx] ?? null
      : null);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#05080F] text-cream select-none">
      {/* LCP = dark scene image (desk-night-off), skipped when embedded or on MonitorDesktop */}
      {!isEmbedded && !desktopOpen && activeDoorId !== "globe" && (
        <>
          <link
            rel="preload"
            as="image"
            type="image/avif"
            imageSrcSet="/scene/desk-night-off-1600.avif 1600w, /scene/desk-night-off-2600.avif 2600w"
            imageSizes="(max-width: 1024px) 1600px, 2600px"
          />
          <link
            rel="preload"
            as="image"
            type="image/avif"
            imageSrcSet="/scene/desk-night-on-1600.avif 1600w, /scene/desk-night-on-2600.avif 2600w"
            imageSizes="(max-width: 1024px) 1600px, 2600px"
          />
        </>
      )}

      {/* =====================================================================
          TINY TOP BAR: Hidden when MonitorDesktop is active so there is only 1 navigation bar
      ===================================================================== */}
      {!isEmbedded && !desktopOpen && (
      <header
        className={`fixed top-0 inset-x-0 z-50 h-12 px-2.5 sm:px-5 flex items-center justify-between gap-1.5 sm:gap-2 transition-colors duration-500 ${
          introBlocking
            ? "bg-transparent border-b border-transparent"
            : "bg-[#080C14]/82 border-b border-white/10 backdrop-blur-md"
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (resumeOpen) closeResumeView();
              if (isEmbedded) {
                setSelectedProjectId(null);
                openDoor("monitor", false);
              } else if (activeDoorId) {
                closeDoor(false);
              }
            }}
            className="font-serif text-base sm:text-2xl text-cream hover:text-amber transition-colors shrink-0"
          >
            <span className="sm:hidden">
              {introBlocking ? PORTFOLIO.meta.name : "Adrian"}
            </span>
            <span className="hidden sm:inline">{PORTFOLIO.meta.name}</span>
          </button>

          <LivePresenceBadge
            presence={presence}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Desk controls appear once lamp is switched on */}
          {!introBlocking && (
            <>
              {/* Object Shortcuts Menu (hidden on narrow mobile where KeycapDock sits directly below) */}
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setShortcutsOpen((o) => !o)}
                  aria-expanded={shortcutsOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-xs text-cream transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 text-amber" />
                  <span className="hidden sm:inline">Desk items</span>
                  <ChevronDown className="w-3 h-3 text-creamMuted" />
                </button>

                {shortcutsOpen && (
                  <div
                    role="menu"
                    aria-label="Jump to desk item"
                    className="absolute right-0 mt-1.5 w-56 rounded-xl bg-[#0E1524] border border-nightBorder shadow-2xl p-1.5 z-50 grid grid-cols-1 gap-0.5"
                  >
                    {PORTFOLIO.doors.map((door: DeskDoorItem) => {
                      const isCurrent =
                        activeDoorId === door.id && !resumeOpen;
                      return (
                        <button
                          key={door.id}
                          type="button"
                          role="menuitem"
                          onClick={() => openDoor(door.id, true)}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                            isCurrent
                              ? "bg-amber text-night font-semibold"
                              : "text-cream hover:bg-nightSurface"
                          }`}
                        >
                          <span>{door.label}</span>
                          <span
                            className={`text-[10px] ${
                              isCurrent ? "text-night/75" : "text-creamMuted"
                            }`}
                          >
                            #{door.hash}
                          </span>
                        </button>
                      );
                    })}
                    <div className="my-1 border-t border-nightBorder" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        toggleLamp();
                        setShortcutsOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-creamMuted hover:text-cream hover:bg-nightSurface flex items-center justify-between"
                    >
                      <span>Desk lamp</span>
                      <span>{isLampLit ? "On" : "Off"}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Margin Notes & After-5/9-5 switches apply only to standalone painted-desk mode */}
              {!isEmbedded && (
                <>
                  {/* Margin Notes Toggle ("notes on/off") */}
                  <button
                    type="button"
                    onClick={() => {
                      setNotesIdlePreview(false);
                      setNotesPinnedOn((prev) => !prev);
                    }}
                    aria-pressed={notesPinnedOn}
                    aria-label={
                      notesPinnedOn
                        ? "Turn hand-drawn margin notes off"
                        : "Turn hand-drawn margin notes on"
                    }
                    className={`inline-flex items-center gap-1 sm:gap-1.5 min-h-[32px] sm:min-h-[34px] px-2 sm:px-3 py-1 rounded-lg border text-[11px] sm:text-xs transition-colors ${
                      notesPinnedOn
                        ? "bg-amber/20 border-amber/70 text-cream font-medium"
                        : "bg-nightSurface hover:bg-nightCard border-nightBorder text-creamMuted hover:text-cream"
                    }`}
                  >
                    <PenLine
                      className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${
                        notesPinnedOn ? "text-amber" : "text-creamMuted"
                      }`}
                    />
                    <span className="hidden min-[440px]:inline sm:hidden">notes</span>
                    <span className="hidden sm:inline">
                      {notesPinnedOn ? "notes on" : "notes off"}
                    </span>
                  </button>

                  {/* After 5 / Daylight Switch */}
                  <div
                    role="group"
                    aria-label="Time of day lighting"
                    className="inline-flex items-center p-0.5 rounded-lg bg-nightSurface border border-nightBorder text-[11px] sm:text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectTimeMode("night")}
                      aria-pressed={isNight}
                      className={`min-h-[28px] sm:min-h-[30px] px-1.5 sm:px-2.5 py-0.5 rounded-md font-medium transition-colors ${
                        isNight
                          ? "bg-amber text-night"
                          : "text-creamMuted hover:text-cream"
                      }`}
                    >
                      After 5
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectTimeMode("day")}
                      aria-pressed={!isNight}
                      className={`min-h-[28px] sm:min-h-[30px] px-1.5 sm:px-2.5 py-0.5 rounded-md font-medium transition-colors ${
                        !isNight
                          ? "bg-amber text-night"
                          : "text-creamMuted hover:text-cream"
                      }`}
                    >
                      Daylight
                    </button>
                  </div>
                </>
              )}
            </>
          )}

          {/* Optional sound toggle (muted by default; enables pull-switch click + ambient rain/hum/drip) */}
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={
              soundOn
                ? "Mute desk sounds (rain, lamp click, keycap thock, page flip)"
                : "Enable desk sounds (rain, lamp click, keycap thock, page flip)"
            }
            className="inline-flex items-center justify-center min-w-[30px] sm:min-w-[34px] min-h-[32px] sm:min-h-[34px] px-1.5 sm:px-2 rounded-lg bg-nightSurface/90 hover:bg-nightCard border border-nightBorder text-xs text-creamMuted hover:text-cream transition-colors"
          >
            {soundOn ? (
              <Volume2 className="w-3.5 h-3.5 text-amber" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-creamMuted/75" />
            )}
          </button>

          {/* Resume View Link: Always visible & clickable so recruiters can skip */}
          <button
            type="button"
            onClick={() => (resumeOpen ? closeResumeView() : openResumeView())}
            aria-pressed={resumeOpen}
            className={`min-h-[32px] sm:min-h-[34px] px-2 sm:px-3.5 py-1 rounded-lg text-[11px] sm:text-xs font-medium transition-colors border ${
              resumeOpen
                ? "bg-amber text-night border-amber font-semibold"
                : "bg-nightSurface/90 hover:bg-nightCard text-cream border-amber/55"
            }`}
          >
            <span className="sm:hidden">Resume</span>
            <span className="hidden sm:inline">Resume view</span>
          </button>
        </div>
      </header>
      )}

      {/* =====================================================================
          SIGNATURE PULL-CHAIN INTRO OVERLAY (Visual layer, aria-hidden except button)
      ===================================================================== */}
      {chainMounted && !resumeOpen && !isEmbedded && (
        <PullChainIntro
          viewportH={viewport.h}
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
          onPlayClickSound={() => soundEngineRef.current?.playLampClick(true)}
          onTriggerReveal={handleTriggerLampReveal}
          onFullyRetracted={handleChainFullyRetracted}
        />
      )}

      {/* =====================================================================
          FULL-SCREEN INTERACTIVE PAINTED DESK VIEWPORT (All content stays in DOM)
      ===================================================================== */}
      <main
        id="desk-viewport"
        aria-label="Adrian's interactive studio desk"
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        className="fixed inset-0 w-full h-full overflow-hidden bg-[#05080F] touch-none"
      >
        {isEmbedded || desktopOpen || activeDoorId === "globe" ? (
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse at 50% 38%, #101A2E 0%, #070B14 72%, #05080F 100%)",
            }}
            className="absolute inset-0"
          />
        ) : (
        <div
          id="desk-painted-stage"
          style={{
            width: `${cameraLayout.stageW}px`,
            height: `${cameraLayout.stageH}px`,
            transformOrigin: "0 0",
            transform: `translate3d(${cameraLayout.tx.toFixed(
              1
            )}px, ${cameraLayout.ty.toFixed(1)}px, 0) scale(${
              cameraLayout.scale
            })`,
            willChange: cameraMoving ? "transform" : "auto",
            transition:
              prefersReducedMotion || panDragRef.current.active
                ? "none"
                : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative"
        >
          {/* LAYER 1 (LCP BASE): DESK NIGHT OFF (~8% brightness during dark state, lifting synchronously with radial reveal) */}
          <picture
            ref={nightOffBaseRef}
            style={{
              filter:
                introState === "dark"
                  ? "brightness(0.085) contrast(1.06)"
                  : introState === "lit"
                  ? "brightness(1)"
                  : undefined,
            }}
            className="block w-full h-full"
          >
            <source
              type="image/avif"
              srcSet="/scene/desk-night-off-1600.avif 1600w, /scene/desk-night-off-2600.avif 2600w"
              sizes="(max-width: 1024px) 1600px, 2600px"
            />
            <source
              type="image/webp"
              srcSet="/scene/desk-night-off-1600.webp 1600w, /scene/desk-night-off-2600.webp 2600w"
              sizes="(max-width: 1024px) 1600px, 2600px"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/scene/desk-night-off.png"
              alt="Painted gouache illustration of Adrian's wide desk studio with a 34-inch ultrawide monitor, ZimaBoard, Raspberry Pi, globe, and plants"
              width={2600}
              height={1463}
              fetchPriority="high"
              decoding="sync"
              loading="eager"
              draggable={false}
              className="w-full h-full object-cover block"
            />
          </picture>

          {want4000w && isNight && !lampOn && (
            <picture
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                loaded4000.nightOff ? "opacity-100" : "opacity-0"
              }`}
            >
              <source
                type="image/avif"
                srcSet="/scene/desk-night-off-4000.avif"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/scene/desk-night-off-4000.webp"
                alt=""
                onLoad={() =>
                  setLoaded4000((s) => ({ ...s, nightOff: true }))
                }
                draggable={false}
                className="w-full h-full object-cover block"
              />
            </picture>
          )}

          {/* LAYER 2 (PRELOADED EAGER): DESK NIGHT ON (Revealed via 900ms radial mask from lamp shade) */}
          <div
            ref={nightOnRevealRef}
            aria-hidden={!(isNight && lampOn && introState !== "dark")}
            className={`pointer-events-none absolute inset-0 ${
              introState === "lit" && !prefersReducedMotion
                ? "transition-opacity duration-[400ms] ease-in-out"
                : ""
            } ${
              introState === "dark"
                ? "opacity-0"
                : isNight && lampOn
                ? "opacity-100"
                : "opacity-0"
            }`}
          >
            <picture>
              <source
                type="image/avif"
                srcSet="/scene/desk-night-on-1600.avif 1600w, /scene/desk-night-on-2600.avif 2600w"
                sizes="(max-width: 1024px) 1600px, 2600px"
              />
              <source
                type="image/webp"
                srcSet="/scene/desk-night-on-1600.webp 1600w, /scene/desk-night-on-2600.webp 2600w"
                sizes="(max-width: 1024px) 1600px, 2600px"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/scene/desk-night-on.png"
                alt=""
                width={2600}
                height={1463}
                loading="eager"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover block"
              />
            </picture>

            {want4000w && (
              <picture
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                  loaded4000.nightOn && isNight && lampOn
                    ? "opacity-100"
                    : "opacity-0"
                }`}
              >
                <source
                  type="image/avif"
                  srcSet="/scene/desk-night-on-4000.avif"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/scene/desk-night-on-4000.webp"
                  alt=""
                  onLoad={() =>
                    setLoaded4000((s) => ({ ...s, nightOn: true }))
                  }
                  draggable={false}
                  className="w-full h-full object-cover block"
                />
              </picture>
            )}
          </div>

          {/* Warm Tungsten Bloom Radiating from the Lamp Shade during the 900ms Reveal */}
          <div
            ref={lampBloomRef}
            aria-hidden="true"
            style={{ opacity: 0, mixBlendMode: "screen" }}
            className="pointer-events-none absolute inset-0 z-10"
          />

          {/* LAYER 3: DAYLIGHT */}
          <picture
            aria-hidden={isNight}
            className={`pointer-events-none absolute inset-0 ${
              prefersReducedMotion
                ? ""
                : "transition-opacity duration-[400ms] ease-in-out"
            } ${!isNight && introState === "lit" ? "opacity-100" : "opacity-0"}`}
          >
            <source
              type="image/avif"
              srcSet="/scene/desk-day-1600.avif 1600w, /scene/desk-day-2600.avif 2600w"
              sizes="(max-width: 1024px) 1600px, 2600px"
            />
            <source
              type="image/webp"
              srcSet="/scene/desk-day-1600.webp 1600w, /scene/desk-day-2600.webp 2600w"
              sizes="(max-width: 1024px) 1600px, 2600px"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/scene/desk-day.png"
              alt=""
              width={2600}
              height={1463}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="w-full h-full object-cover block"
            />
          </picture>

          {want4000w && !isNight && (
            <picture
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                loaded4000.day ? "opacity-100" : "opacity-0"
              }`}
            >
              <source type="image/avif" srcSet="/scene/desk-day-4000.avif" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/scene/desk-day-4000.webp"
                alt=""
                onLoad={() => setLoaded4000((s) => ({ ...s, day: true }))}
                draggable={false}
                className="w-full h-full object-cover block"
              />
            </picture>
          )}

          {/* SOFT WARM HOVER GLOW ON DESK */}
          {activeHoverSpot && !activeDoorId && !introBlocking && (
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle 180px at ${activeHoverSpot.centerX}% ${activeHoverSpot.centerY}%, rgba(232,169,81,0.42), rgba(232,169,81,0.1) 52%, transparent 78%)`,
                mixBlendMode: "soft-light",
              }}
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            />
          )}

          {/* SECTION 2: LIVE ANIMATED DESK OVERLAYS (Start AFTER lamp reveal completes) */}
          {aliveStarted && (
            <LiveDeskOverlays
              isNight={isNight}
              isLampLit={isLampLit}
              activePaintBgUrl={activePaintBgUrl}
              paused={overlaysPaused}
              prefersReducedMotion={prefersReducedMotion}
              cursorNorm={cursorNorm}
              isMonitorZoomed={activeDoorId === "monitor" && panelSettled}
              toluSpeechLine={toluSpeechLine}
              toluMood={toluEaster.mood}
              toluEasterKey={toluEaster.key}
              flTimeText={presence?.timeString}
              flStatusText={presence?.status}
            />
          )}

          {/* MATCHING KEY GLOW ON THE PAINTED WHITE/NAVY/GOLD KEYBOARD */}
          <PaintedKeyboardGlow
            pressedKey={pressedKey}
            prefersReducedMotion={prefersReducedMotion}
          />

          {/* HAND-DRAWN SVG MARGIN NOTES LAYER */}
          <MarginNotesOverlay
            isNight={isNight}
            notesPinnedOn={notesPinnedOn}
            idlePreviewVisible={notesIdlePreview}
            hoveredNoteKeys={hoveredNoteKeys}
            isMobile={isMobile}
            hidden={Boolean(activeDoorId) || introBlocking || !aliveStarted}
            prefersReducedMotion={prefersReducedMotion}
          />

          {/* CLICKABLE LAMP HEAD HOTSPOT */}
          {!activeDoorId && (
            <button
              type="button"
              tabIndex={introBlocking ? -1 : 0}
              onFocus={() => setLampFocused(true)}
              onBlur={() => setLampFocused(false)}
              onClick={(e) => {
                e.stopPropagation();
                if (panDragRef.current.moved || introBlocking) return;
                toggleLamp();
              }}
              aria-pressed={isLampLit}
              aria-label={
                isLampLit ? "Turn desk lamp off" : "Turn desk lamp on"
              }
              style={{
                left: "28.2%",
                top: "28.8%",
                width: "8.2%",
                height: "15.2%",
              }}
              className="desk-hotspot group absolute z-20 min-w-[44px] min-h-[44px] rounded-full cursor-pointer bg-transparent"
            >
              <span
                aria-hidden="true"
                style={{
                  background:
                    "radial-gradient(circle, rgba(232,169,81,0.38) 0%, rgba(232,169,81,0.08) 58%, transparent 78%)",
                }}
                className={`pointer-events-none absolute -inset-3 rounded-full transition-opacity duration-200 ${
                  lampFocused ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              />
              <span className="pointer-events-none hidden sm:block absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md bg-night/95 border border-amber/65 text-[11px] text-cream opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                {isLampLit ? "Turn lamp off" : "Turn lamp on"}
              </span>
            </button>
          )}

          {/* SECONDARY TWIN CLICK AREAS */}
          {!activeDoorId && !introBlocking && (
            <>
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onMouseEnter={() => {
                  setHoveredId("homelab");
                  setHoveredNoteKeys(["pi"]);
                  setShowOnceHint(false);
                }}
                onMouseLeave={() => {
                  setHoveredId((p) => (p === "homelab" ? null : p));
                  setHoveredNoteKeys((keys) =>
                    keys.filter((k) => k !== "pi")
                  );
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (panDragRef.current.moved) return;
                  openDoor("homelab");
                }}
                style={{
                  left: "38.3%",
                  top: "64.5%",
                  width: "6.4%",
                  height: "8.0%",
                }}
                className="absolute z-20 min-w-[44px] min-h-[44px] cursor-pointer bg-transparent rounded-lg"
              />
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onMouseEnter={() => {
                  setHoveredId("monitor");
                  setHoveredNoteKeys(["monitor"]);
                  setShowOnceHint(false);
                }}
                onMouseLeave={() => {
                  setHoveredId((p) => (p === "monitor" ? null : p));
                  setHoveredNoteKeys((keys) =>
                    keys.filter((k) => k !== "monitor")
                  );
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (panDragRef.current.moved) return;
                  openDoor("monitor");
                }}
                style={{
                  left: "41.0%",
                  top: "73.0%",
                  width: "20.8%",
                  height: "10.0%",
                }}
                className="absolute z-20 cursor-pointer bg-transparent rounded-xl"
              />
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onMouseEnter={() => {
                  setHoveredId("mug");
                  setShowOnceHint(false);
                }}
                onMouseLeave={() =>
                  setHoveredId((p) => (p === "mug" ? null : p))
                }
                onClick={(e) => {
                  e.stopPropagation();
                  if (panDragRef.current.moved) return;
                  openDoor("mug");
                }}
                style={{
                  left: "80.2%",
                  top: "79.0%",
                  width: "5.5%",
                  height: "5.4%",
                }}
                className="absolute z-20 min-w-[44px] min-h-[44px] cursor-pointer bg-transparent rounded-lg"
              />
            </>
          )}

          {/* ALL 11 ACCESSIBLE DESK OBJECT HOTSPOTS (Remain in DOM behind intro for SEO & AT) */}
          {!activeDoorId &&
            PORTFOLIO.doors.map((door) => {
              const box = HOTSPOTS[door.id];
              const isHovered = hoveredId === door.id && !introBlocking;

              return (
                <button
                  key={door.id}
                  ref={(el) => {
                    doorButtonRefs.current[door.id] = el;
                  }}
                  type="button"
                  tabIndex={introBlocking ? -1 : 0}
                  aria-label={`${door.label}, ${door.objectName}`}
                  onMouseEnter={() => {
                    if (introBlocking) return;
                    setHoveredId(door.id);
                    setHoveredNoteKeys(doorToNoteKeys(door.id, "primary"));
                    setWant4000w(true);
                    setShowOnceHint(false);
                    if (door.id === "globe") preloadPaintedGlobe3D();
                  }}
                  onMouseLeave={() => {
                    setHoveredId((p) => (p === door.id ? null : p));
                    setHoveredNoteKeys([]);
                  }}
                  onFocus={() => {
                    if (introBlocking) return;
                    setWant4000w(true);
                    if (!programmaticFocusRef.current) {
                      setHoveredId(door.id);
                      setHoveredNoteKeys(doorToNoteKeys(door.id, "focus"));
                    }
                    if (door.id === "globe") preloadPaintedGlobe3D();
                    if (isMobile) {
                      setMobilePanX(Math.max(16, Math.min(84, box.centerX)));
                    }
                  }}
                  onBlur={() => {
                    setHoveredId((p) => (p === door.id ? null : p));
                    setHoveredNoteKeys([]);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (panDragRef.current.moved || introBlocking) return;
                    openDoor(door.id);
                  }}
                  style={{
                    left: `${box.left}%`,
                    top: `${box.top}%`,
                    width: `${box.width}%`,
                    height: `${box.height}%`,
                  }}
                  className="desk-hotspot group absolute z-20 min-w-[44px] min-h-[44px] rounded-xl cursor-pointer bg-transparent"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-3 rounded-full transition-opacity duration-200 ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                    style={{
                      background:
                        "radial-gradient(circle, rgba(232,169,81,0.34) 0%, rgba(232,169,81,0.08) 56%, transparent 78%)",
                    }}
                  />

                  <span
                    className={`pointer-events-none absolute -top-9 ${
                      box.tooltipAlign === "left"
                        ? "left-2"
                        : box.tooltipAlign === "right"
                        ? "right-0"
                        : "left-1/2 -translate-x-1/2"
                    } whitespace-nowrap px-3 py-1 rounded-md bg-night/95 border border-amber/70 text-cream shadow-lampGlow transition-all duration-150 flex items-center ${
                      isHovered
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 translate-y-1"
                    }`}
                  >
                    <span className="font-serif text-base text-cream leading-none">
                      {door.label}
                    </span>
                  </span>
                </button>
              );
            })}
        </div>
        )}

        {/* MOBILE PAN INDICATOR ABOVE KEYCAP DOCK */}
        {isMobile && !activeDoorId && introState === "lit" && !resumeOpen && (
          <div className="fixed bottom-[66px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1 pointer-events-none">
            <div className="w-28 h-1 rounded-full bg-white/15 overflow-hidden">
              <div
                style={{
                  width: "34%",
                  transform: `translateX(${((mobilePanX - 16) / 68) * 190}%)`,
                }}
                className="h-full rounded-full bg-amber"
              />
            </div>
          </div>
        )}

        {/* 3D MECHANICAL KEYCAP DOCK (Hidden when MonitorDesktop is active so Taskbar is the single nav bar) */}
        {!introBlocking && !resumeOpen && !isEmbedded && !desktopOpen && (
          <KeycapDock
            activeDoorId={activeDoorId}
            resumeOpen={resumeOpen}
            pressedKey={pressedKey}
            prefersReducedMotion={prefersReducedMotion}
            onActivateKey={handleActivateKeycap}
            onPressChange={(code) => {
              if (keyPressTimerRef.current) {
                clearTimeout(keyPressTimerRef.current);
              }
              setPressedKey(code);
            }}
            onHoverDoor={(doorId) => {
              if (activeDoorId || isMobile) return;
              setHoveredId(doorId);
              setHoveredNoteKeys(
                doorId ? doorToNoteKeys(doorId, "focus") : []
              );
            }}
          />
        )}

        {/* IN-SCENE ANCHORED PANELS (Desktop) & BOTTOM SHEETS (Mobile) */}
        {activeDoorId && (panelSettled || activeDoorId === "globe") && (
          <ZoomedScenePanels
            activeDoorId={activeDoorId}
            isEmbedded={isEmbedded}
            selectedProjectId={selectedProjectId}
            isClosing={panelClosing}
            isMobile={isMobile}
            prefersReducedMotion={prefersReducedMotion}
            monitorScreenRect={monitorScreenRect}
            phoneScreenRect={phoneScreenRect}
            globeOriginRect={globeOriginRect}
            globeExpanded={globeExpanded}
            onClose={() => {
              setActiveDoorId(null);
              if (isEmbedded) {
                openDesktopApp("sentinel-id");
              } else {
                openDesktopApp("sentinel-id", "projects");
              }
            }}
            onPrevDoor={() => stepDoor(-1)}
            onNextDoor={() => stepDoor(1)}
            onTriggerToluTalk={triggerToluTalk}
            onPlayPageFlip={() => soundEngineRef.current?.playPageFlip()}
          />
        )}
      </main>

      {/* COMPUTER DESKTOP MONITOR OS (Replaces old empty panel + tab row + dock) */}
      {(desktopOpen || (isEmbedded && activeDoorId !== "globe")) &&
        !resumeOpen && (
          <MonitorDesktop
            initialWindowId={initialDesktopApp}
            navigationSignal={desktopNavSignal}
            isEmbedded={isEmbedded}
            isMobile={isMobile}
            prefersReducedMotion={prefersReducedMotion}
            presence={presence}
            onExitToRoom={() => {
              const inParentFrame =
                isEmbedded ||
                (typeof window !== "undefined" &&
                  (window.parent !== window ||
                    new URLSearchParams(window.location.search).get(
                      "embedded"
                    ) === "1"));
              if (inParentFrame) {
                try {
                  window.parent?.postMessage(
                    { adrianRoom: "leave" },
                    window.location.origin
                  );
                } catch {}
              } else {
                window.location.href = "/";
              }
            }}
            onOpenPrintableResume={() => {
              setDesktopOpen(false);
              openResumeView();
            }}
          />
        )}

      {/* ALWAYS-IN-DOM ACCESSIBLE & SEO ONE-PAGE RESUME VIEW */}
      <ResumeView visible={resumeOpen} onClose={closeResumeView} />
    </div>
  );
}
