"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import {
  PORTFOLIO,
  DeskObjectId,
  ProjectItem,
  isFilledValue,
} from "@/content/portfolio";
import { GLOBE_COUNTER_LABEL } from "@/data/places";
import { preloadPaintedGlobe3D } from "./preloadGlobe";
import PlacesListView from "./PlacesListView";
import RingBinderNotebook from "./RingBinderNotebook";

const LazyPaintedGlobe3D = React.lazy(() => preloadPaintedGlobe3D());

export interface ViewportRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ZoomedScenePanelsProps {
  activeDoorId: DeskObjectId;
  isEmbedded?: boolean;
  selectedProjectId?: string | null;
  isClosing?: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  monitorScreenRect: ViewportRect | null;
  phoneScreenRect: ViewportRect | null;
  globeOriginRect: ViewportRect | null;
  globeExpanded: boolean;
  onClose: () => void;
  onPrevDoor: () => void;
  onNextDoor: () => void;
  onTriggerToluTalk: () => void;
  onPlayPageFlip?: () => void;
}

/** Shared compact footer controls for moving between desk objects or returning to the desk */
function PanelNavFooter({
  onPrev,
  onNext,
  onClose,
  lightTheme = false,
}: {
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  lightTheme?: boolean;
}) {
  return (
    <div
      className={`pt-3.5 mt-4 border-t flex flex-wrap items-center justify-between gap-2 text-xs font-medium ${
        lightTheme ? "border-ink/15" : "border-nightBorder"
      }`}
    >
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onPrev}
          className={`min-h-[34px] px-3 py-1 rounded transition-colors ${
            lightTheme
              ? "bg-black/10 hover:bg-black/15 text-ink"
              : "bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream"
          }`}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          className={`min-h-[34px] px-3 py-1 rounded transition-colors ${
            lightTheme
              ? "bg-black/10 hover:bg-black/15 text-ink"
              : "bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream"
          }`}
        >
          Next
        </button>
      </div>

      <button
        type="button"
        onClick={onClose}
        className={`min-h-[34px] px-3.5 py-1 rounded transition-colors ${
          lightTheme
            ? "bg-ink text-paperStock hover:bg-ink/90"
            : "bg-amber text-night hover:bg-amberBright font-semibold"
        }`}
      >
        Back to desk
      </button>
    </div>
  );
}

/** Mini OS Desktop rendered directly ON the 34" ultrawide monitor screen */
function UltrawideProjectsDesktop({
  selectedProject,
  onSelectProject,
}: {
  selectedProject: ProjectItem | null;
  onSelectProject: (p: ProjectItem | null) => void;
}) {
  return (
    <div className="w-full h-full bg-[#0C121E] text-cream flex flex-col justify-between overflow-hidden rounded-[3px] border border-white/10 shadow-inner">
      {/* Top OS Menu Bar */}
      <div className="h-7 px-3 bg-[#070B13] border-b border-white/10 flex items-center justify-between gap-2 text-[11px] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-amber shrink-0" />
          <span className="font-medium text-cream truncate">
            Projects — 34&quot; Workspace
          </span>
          {selectedProject && (
            <span className="text-creamMuted truncate">
              / {selectedProject.title}
            </span>
          )}
        </div>

        {selectedProject ? (
          <button
            type="button"
            onClick={() => onSelectProject(null)}
            className="px-2 py-0.5 rounded bg-nightSurface hover:bg-nightCard border border-amber/50 text-[11px] text-amber shrink-0"
          >
            All 7 windows
          </button>
        ) : (
          <span className="text-creamMuted text-[10px] hidden sm:inline">
            Click any window to inspect
          </span>
        )}
      </div>

      {/* Desktop Surface: Either 7 Project Mini-Windows OR Focused Project Detail Window */}
      <div className="flex-1 overflow-y-auto p-2.5 sm:p-3.5">
        {selectedProject ? (
          <div className="h-full rounded-lg bg-[#121A2B] border border-amber/50 p-3.5 sm:p-4 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber/80" />
                  <h3 className="font-serif text-2xl sm:text-3xl text-cream leading-none">
                    {selectedProject.title}
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber/15 border border-amber/45 text-[11px] text-amber">
                  {selectedProject.status}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-cream/95 leading-relaxed">
                {selectedProject.oneLiner}
              </p>
              <p className="text-xs text-creamMuted mt-2 leading-relaxed">
                {selectedProject.detail}
              </p>

              {selectedProject.id === "majorhub" && (
                <div className="mt-3 grid grid-cols-4 gap-2 max-w-[560px]">
                  {PORTFOLIO.majorhubScreens.map((screen) => (
                    <div
                      key={screen.src}
                      className="rounded-md overflow-hidden border border-white/15 bg-[#090E18] aspect-[16/10]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={screen.src}
                        alt={screen.caption}
                        draggable={false}
                        className="w-full h-full object-cover object-top block"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 mt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded bg-[#0A0F1A] border border-nightBorder text-[11px] text-creamMuted"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {selectedProject.linkHref && selectedProject.linkLabel && (
                  <a
                    href={selectedProject.linkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded bg-amber hover:bg-amberBright text-night text-xs font-semibold transition-colors"
                  >
                    {selectedProject.linkLabel}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onSelectProject(null)}
                  className="px-2.5 py-1 rounded bg-nightSurface hover:bg-nightCard border border-nightBorder text-xs text-cream"
                >
                  All windows
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {PORTFOLIO.projects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectProject(proj)}
                className="text-left rounded-lg bg-[#131C2E] hover:bg-[#18243A] border border-white/12 hover:border-amber/65 p-2.5 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Mini window titlebar */}
                  <div className="flex items-center justify-between gap-1.5 pb-1.5 mb-1.5 border-b border-white/10">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber/75" />
                      <span className="w-1.5 h-1.5 rounded-full bg-creamMuted/40" />
                    </div>
                    <span className="text-[9.5px] text-amber truncate max-w-[125px]">
                      {proj.status}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg sm:text-xl text-cream group-hover:text-amber transition-colors leading-tight">
                    {proj.shortTitle}
                  </h3>
                  <p className="text-[11px] text-creamMuted line-clamp-2 mt-1 leading-snug">
                    {proj.oneLiner}
                  </p>
                </div>

                <div className="mt-2 pt-1.5 border-t border-white/5 text-[10px] text-creamMuted/80 truncate">
                  {proj.stack.slice(0, 3).join(" · ")}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Mini Dock */}
      <div className="h-7 px-2.5 bg-[#070B13] border-t border-white/10 hidden sm:flex items-center justify-between gap-2 text-[10.5px]">
        <div className="flex items-center gap-1 overflow-x-auto">
          {PORTFOLIO.projects.map((p) => {
            const active = selectedProject?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProject(active ? null : p)}
                className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                  active
                    ? "bg-amber text-night font-semibold"
                    : "text-creamMuted hover:text-cream hover:bg-white/5"
                }`}
              >
                {p.shortTitle}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[10px] text-amber/90 shrink-0">
          $ build --after-5
        </span>
      </div>
    </div>
  );
}

export default function ZoomedScenePanels({
  activeDoorId,
  isEmbedded = false,
  selectedProjectId = null,
  isClosing = false,
  isMobile,
  prefersReducedMotion,
  monitorScreenRect,
  phoneScreenRect,
  globeOriginRect,
  globeExpanded,
  onClose,
  onPrevDoor,
  onNextDoor,
  onTriggerToluTalk,
  onPlayPageFlip,
}: ZoomedScenePanelsProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    () =>
      selectedProjectId
        ? PORTFOLIO.projects.find((p) => p.id === selectedProjectId) ?? null
        : null
  );

  useEffect(() => {
    if (!selectedProjectId) {
      setSelectedProject(null);
      return;
    }
    const found =
      PORTFOLIO.projects.find((p) => p.id === selectedProjectId) ?? null;
    setSelectedProject(found);
  }, [selectedProjectId]);
  const [screenIdx, setScreenIdx] = useState<number>(0);
  const [activeStopIdx, setActiveStopIdx] = useState<number>(0);
  const [globeViewMode, setGlobeViewMode] = useState<"globe" | "list">("globe");
  const swipeStartXRef = useRef<number | null>(null);

  const paperSlideClass = prefersReducedMotion
    ? ""
    : isClosing
    ? "paper-slide-out"
    : "paper-slide-in";

  const hasResumePdf = isFilledValue(PORTFOLIO.meta.resumePdfPath);
  const hasEmail = isFilledValue(PORTFOLIO.contacts.email);
  const hasLinkedin = isFilledValue(PORTFOLIO.contacts.linkedinUrl);
  const hasPersonalIg = isFilledValue(PORTFOLIO.contacts.personalIg);

  const screens = PORTFOLIO.majorhubScreens;
  const activeScreen = screens[screenIdx] ?? screens[0];

  const stops = PORTFOLIO.journey.stops;
  const activeStop = stops[activeStopIdx] ?? stops[0];

  const handlePhoneSwipeStart = (clientX: number) => {
    swipeStartXRef.current = clientX;
  };

  const handlePhoneSwipeEnd = (clientX: number) => {
    if (swipeStartXRef.current === null) return;
    const delta = clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(delta) > 28) {
      if (delta < 0) {
        setScreenIdx((i) => (i + 1) % screens.length);
      } else {
        setScreenIdx((i) => (i - 1 + screens.length) % screens.length);
      }
    }
  };

  /* =========================================================================
     MOBILE BOTTOM SHEET LAYOUT (< 768px) — Tap object to zoom + bottom sheet
  ========================================================================= */
  if (isMobile && activeDoorId !== "globe") {
    return (
      <div
        role="dialog"
        aria-modal="false"
        aria-label={
          PORTFOLIO.doors.find((d) => d.id === activeDoorId)?.label ??
          "Desk item"
        }
        className={`fixed inset-x-0 bottom-[64px] z-40 max-h-[calc(100dvh-118px)] overflow-y-auto rounded-t-2xl border-t border-amber/45 bg-[#0D1422]/98 backdrop-blur-md p-4 pb-5 shadow-2xl ${paperSlideClass}`}
      >
        <div className="w-10 h-1 rounded-full bg-creamMuted/30 mx-auto mb-3" />

        {activeDoorId === "monitor" && (
          <div className="h-[44dvh] min-h-[290px]">
            <UltrawideProjectsDesktop
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
            />
          </div>
        )}

        {activeDoorId === "homelab" && (
          <div className="rounded-xl bg-paperStock text-ink p-4 border border-[#D8CCB4]">
            <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-ink/15">
              <h2 className="font-serif text-2xl text-ink">
                {PORTFOLIO.homelabSpec.heading}
              </h2>
              <span className="px-2 py-0.5 rounded bg-ink text-paperStock text-[11px]">
                {PORTFOLIO.homelabSpec.status}
              </span>
            </div>
            <div className="space-y-2 text-xs text-ink/90">
              {PORTFOLIO.homelabSpec.whatRunsWhere.map((item) => (
                <div key={item.node}>
                  <p className="font-semibold text-ink">{item.node}</p>
                  <p className="text-inkMuted">{item.role}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={onTriggerToluTalk}
              className="mt-3 w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#152536] text-[#8BE3F5] text-xs font-medium"
            >
              Say hey to Tolu (Pi face speaks)
            </button>
          </div>
        )}

        {activeDoorId === "phone" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-cream">MajorHub</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber/15 border border-amber/50 text-xs text-amber">
                coming to the App Store
              </span>
            </div>
            <p className="text-xs text-creamMuted">
              {PORTFOLIO.projects[0].oneLiner}
            </p>
            <div
              onPointerDown={(e) => handlePhoneSwipeStart(e.clientX)}
              onPointerUp={(e) => handlePhoneSwipeEnd(e.clientX)}
              className="relative w-44 mx-auto aspect-[9/19.5] rounded-2xl overflow-hidden border-2 border-white/20 bg-paperStock shadow-xl select-none"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeScreen.src}
                alt={activeScreen.caption}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-center gap-2">
              {screens.map((s, idx) => (
                <button
                  key={s.src}
                  type="button"
                  aria-label={`View screenshot ${idx + 1}`}
                  onClick={() => setScreenIdx(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === screenIdx
                      ? "w-6 bg-amber"
                      : "w-2 bg-creamMuted/40"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {activeDoorId === "badge" && (
          <div className="rounded-xl bg-paperStock text-ink p-4 border border-[#D8CCB4]">
            <div className="w-12 h-2 rounded-full bg-night/80 mx-auto mb-3" />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-2xl text-ink">
                {PORTFOLIO.work.role.title}
              </h2>
              <span className="text-xs text-inkMuted">
                {PORTFOLIO.work.role.period}
              </span>
            </div>
            <p className="text-xs font-semibold text-[#8E5616] mb-2">
              {PORTFOLIO.work.role.employer}
            </p>
            <ul className="space-y-1.5 text-xs text-ink/90 list-disc pl-4">
              {PORTFOLIO.work.role.highlights.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            <p className="mt-3 pt-2 border-t border-ink/15 text-[11px] text-inkMuted">
              {PORTFOLIO.work.role.tools.join(" · ")}
            </p>
            {hasResumePdf && (
              <a
                href={PORTFOLIO.meta.resumePdfPath}
                download
                className="mt-3 inline-flex items-center px-3.5 py-1.5 rounded bg-ink text-paperStock text-xs font-semibold"
              >
                Download resume
              </a>
            )}
          </div>
        )}

        {activeDoorId === "frames" && (
          <div className="space-y-3">
            <h2 className="font-serif text-2xl text-cream">
              Education &amp; Certifications
            </h2>
            <div className="rounded-xl bg-paperStock text-ink p-3.5 border border-[#D8CCB4] space-y-2.5">
              <div>
                <p className="font-serif text-xl text-ink">
                  {PORTFOLIO.work.education.school}
                </p>
                <p className="text-xs text-ink/90">
                  {PORTFOLIO.work.education.degree}
                </p>
                <p className="text-xs text-inkMuted">
                  {PORTFOLIO.work.education.minor}
                </p>
              </div>
              <div className="pt-2.5 border-t border-ink/15">
                <p className="text-[10px] uppercase tracking-wider text-inkMuted font-semibold mb-1.5">
                  Certifications
                </p>
                <ol className="space-y-1.5 text-xs text-ink/90 list-decimal pl-4">
                  {PORTFOLIO.work.certifications.map((c) => (
                    <li key={c.name}>
                      <strong className="font-semibold text-ink">
                        {c.name}
                      </strong>
                      , {c.date}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {activeDoorId === "notebook" && (
          <RingBinderNotebook
            isMobile
            prefersReducedMotion={prefersReducedMotion}
            polaroids={PORTFOLIO.notebook.polaroids}
            onPlayPageFlip={onPlayPageFlip}
            onPrevDoor={onPrevDoor}
            onNextDoor={onNextDoor}
            onClose={onClose}
          />
        )}

        {activeDoorId === "hoodie" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-cream">
                {PORTFOLIO.builtAfter5.heading}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber/15 border border-amber/50 text-xs text-amber">
                {PORTFOLIO.builtAfter5.status}
              </span>
            </div>
            <p className="text-xs text-cream/90 leading-relaxed">
              {PORTFOLIO.builtAfter5.blurb}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={PORTFOLIO.builtAfter5.siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-amber text-night text-xs font-semibold"
              >
                {PORTFOLIO.builtAfter5.siteLabel}
              </a>
              <a
                href={PORTFOLIO.builtAfter5.igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-nightSurface border border-nightBorder text-cream text-xs"
              >
                {PORTFOLIO.builtAfter5.igLabel}
              </a>
            </div>
          </div>
        )}

        {activeDoorId === "camera" && (
          <div className="space-y-2.5">
            <h2 className="font-serif text-2xl text-cream">
              {PORTFOLIO.contentCreator.heading}
            </h2>
            <p className="text-xs text-cream/90 leading-relaxed">
              {PORTFOLIO.contentCreator.blurb}
            </p>
            <a
              href={PORTFOLIO.contentCreator.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-amber text-night text-xs font-semibold"
            >
              TikTok ({PORTFOLIO.contentCreator.handle})
            </a>
          </div>
        )}

        {activeDoorId === "mug" && (
          <div className="rounded-md bg-[#F3E289] text-[#1D1B16] p-4 shadow-lg">
            <h2 className="font-serif text-2xl text-[#1D1B16] mb-1.5">
              Want to build something together?
            </h2>
            <div className="flex flex-wrap gap-2 mt-2 text-xs font-semibold">
              {hasEmail && (
                <a
                  href={`mailto:${PORTFOLIO.contacts.email}`}
                  className="px-3 py-1.5 rounded bg-[#1D1B16] text-[#F3E289]"
                >
                  {PORTFOLIO.contacts.email}
                </a>
              )}
              <a
                href={PORTFOLIO.contacts.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded bg-[#1D1B16] text-[#F3E289]"
              >
                GitHub ({PORTFOLIO.contacts.githubHandle})
              </a>
              <a
                href={PORTFOLIO.contacts.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded bg-black/10 text-[#1D1B16]"
              >
                TikTok ({PORTFOLIO.contacts.tiktokHandle})
              </a>
              {hasLinkedin && (
                <a
                  href={PORTFOLIO.contacts.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded bg-black/10 text-[#1D1B16]"
                >
                  LinkedIn
                </a>
              )}
              {hasPersonalIg && (
                <a
                  href={`https://instagram.com/${PORTFOLIO.contacts.personalIg.replace(
                    /^@/,
                    ""
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded bg-black/10 text-[#1D1B16]"
                >
                  {PORTFOLIO.contacts.personalIg}
                </a>
              )}
            </div>
          </div>
        )}

        {activeDoorId === "coffee" && (
          <div className="space-y-2.5">
            <h2 className="font-serif text-2xl text-cream">
              {PORTFOLIO.about.heading}
            </h2>
            {PORTFOLIO.about.paragraphs.map((p, idx) => (
              <p key={idx} className="text-xs text-cream/90 leading-relaxed">
                {p}
              </p>
            ))}
            <div className="pt-2.5 mt-2 border-t border-nightBorder">
              <p className="text-[10px] uppercase tracking-wider text-creamMuted font-semibold mb-1.5">
                Certifications
              </p>
              <ol className="space-y-1 text-xs text-cream/90 list-decimal pl-4">
                {PORTFOLIO.work.certifications.map((c) => (
                  <li key={c.name}>
                    <strong className="font-semibold text-cream">
                      {c.name}
                    </strong>
                    , {c.date}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        <PanelNavFooter
          onPrev={onPrevDoor}
          onNext={onNextDoor}
          onClose={onClose}
        />
      </div>
    );
  }

  /* =========================================================================
     1. GLOBE (#travel) — Crossfades from painted desk globe into 3D Globe
  ========================================================================= */
  if (activeDoorId === "globe") {
    const startRect = globeOriginRect ?? {
      left: 800,
      top: 400,
      width: 240,
      height: 240,
    };

    const globeStyle: React.CSSProperties =
      globeExpanded && isMobile
        ? {
            left: "50%",
            top: "235px",
            width: "212px",
            height: "212px",
            transform: "translate(-50%, -50%)",
            opacity: globeViewMode === "list" ? 0 : 1,
            pointerEvents: globeViewMode === "list" ? "none" : "auto",
          }
        : globeExpanded
        ? {
            left: "30%",
            top: "54%",
            width: "min(44vw, 460px)",
            height: "min(44vw, 460px)",
            transform: "translate(-50%, -50%)",
            opacity: globeViewMode === "list" ? 0 : 1,
            pointerEvents: globeViewMode === "list" ? "none" : "auto",
          }
        : {
            left: `${startRect.left + startRect.width / 2}px`,
            top: `${startRect.top + startRect.height / 2}px`,
            width: `${startRect.width}px`,
            height: `${startRect.width}px`,
            transform: "translate(-50%, -50%)",
            opacity: 0.92,
            pointerEvents: "none",
          };

    return (
      <div
        role="dialog"
        aria-modal="false"
        aria-label="Person of the world — interactive 3D globe"
        className="fixed inset-x-0 top-12 bottom-0 z-30"
      >
        {/* Dark studio scrim fading in smoothly behind the 3D globe */}
        <div
          onClick={onClose}
          style={{
            transition: prefersReducedMotion ? "none" : "opacity 480ms ease",
          }}
          className={`absolute inset-0 bg-[#0B111E] ${
            globeExpanded ? "opacity-[0.94]" : "opacity-35"
          }`}
        />

        {/* 3D Painted Natural Earth Globe */}
        <div
          style={{
            ...globeStyle,
            transition: prefersReducedMotion
              ? "none"
              : "left 480ms cubic-bezier(0.22, 1, 0.36, 1), top 480ms cubic-bezier(0.22, 1, 0.36, 1), width 480ms cubic-bezier(0.22, 1, 0.36, 1), height 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease",
          }}
          className="absolute z-20"
        >
          <Suspense
            fallback={
              <div className="w-full h-full rounded-full bg-[#2E4E6B]/55 border border-amber/30" />
            }
          >
            <LazyPaintedGlobe3D
              stops={stops}
              activeIndex={activeStopIdx}
              onSelectStop={setActiveStopIdx}
              prefersReducedMotion={prefersReducedMotion}
              showLabels={globeExpanded && globeViewMode === "globe"}
            />
          </Suspense>
        </div>

        {/* Expanded Header + Story Card / List View */}
        <div
          style={{
            transition: prefersReducedMotion ? "none" : "opacity 320ms ease",
          }}
          className={`relative z-30 max-w-6xl mx-auto w-full h-full flex flex-col justify-between p-4 sm:p-7 pointer-events-none ${
            globeExpanded ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
            <div>
              <h2 className="font-serif text-2xl sm:text-4xl text-cream leading-none">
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
                aria-label="Travel view mode"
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
                onClick={onClose}
                className="min-h-[32px] px-3 py-1 rounded-lg bg-nightSurface hover:bg-nightCard border border-amber/60 text-xs font-medium text-cream transition-colors"
              >
                Back to desk
              </button>
            </div>
          </div>

          {globeViewMode === "list" ? (
            <div
              className={`mt-4 mb-14 flex-1 overflow-y-auto rounded-2xl border border-nightBorder bg-[#0D1422]/95 p-5 sm:p-7 pointer-events-auto ${
                globeExpanded ? paperSlideClass : ""
              }`}
            >
              <PlacesListView />
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-end md:justify-center md:items-end mt-[225px] md:mt-0 mb-14 md:mb-0">
              <div
                className={`w-full md:w-[44%] flex flex-col gap-3 pointer-events-auto ${
                  globeExpanded ? paperSlideClass : ""
                }`}
              >
                {/* Compact Plain-Fact Postcard Story Card */}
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
                            (prev) => (prev - 1 + stops.length) % stops.length
                          )
                        }
                        className="min-h-[32px] px-3 py-1 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveStopIdx((prev) => (prev + 1) % stops.length)
                        }
                        className="min-h-[32px] px-3 py-1 rounded bg-[#E7DCC7] hover:bg-[#DBD0B8] text-ink transition-colors"
                      >
                        Next
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[32px] px-3 py-1 rounded border border-ink/25 hover:bg-[#E7DCC7] text-ink transition-colors"
                    >
                      Back to desk
                    </button>
                  </div>
                </div>

                {/* Lived Stop Selector Pills */}
                <div
                  role="tablist"
                  aria-label="Places lived"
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
    );
  }

  /* =========================================================================
     2. ULTRAWIDE MONITOR (#projects) — Mini Desktop ON the Monitor Screen
  ========================================================================= */
  if (activeDoorId === "monitor" && (monitorScreenRect || isEmbedded)) {
    return (
      <div className="fixed inset-x-0 top-12 bottom-0 z-30 pointer-events-none">
        {!isEmbedded && (
          <div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 pointer-events-auto cursor-zoom-out"
          />
        )}

        {/* When embedded inside the 3D Blender monitor (?embedded=1), fill the monitor workspace cleanly */}
        <div
          role="dialog"
          aria-label="Projects on the ultrawide monitor"
          onClick={(e) => e.stopPropagation()}
          style={
            isEmbedded
              ? undefined
              : monitorScreenRect
              ? {
                  left: `${monitorScreenRect.left}px`,
                  top: `${monitorScreenRect.top}px`,
                  width: `${monitorScreenRect.width}px`,
                  height: `${monitorScreenRect.height}px`,
                }
              : undefined
          }
          className={
            isEmbedded
              ? "fixed inset-x-3 sm:inset-x-5 top-14 bottom-[66px] z-40 pointer-events-auto"
              : "fixed z-40 pointer-events-auto"
          }
        >
          <div className={`w-full h-full ${paperSlideClass}`}>
            <UltrawideProjectsDesktop
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
            />
          </div>
        </div>

        {!isEmbedded && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-[70px] left-1/2 -translate-x-1/2 z-40 pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-night/95 border border-nightBorder shadow-xl text-xs"
          >
            <button
              type="button"
              onClick={onPrevDoor}
              className="px-2.5 py-1 rounded-full hover:bg-nightSurface text-creamMuted hover:text-cream transition-colors"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1 rounded-full bg-amber hover:bg-amberBright text-night font-semibold transition-colors"
            >
              Back to desk
            </button>
            <button
              type="button"
              onClick={onNextDoor}
              className="px-2.5 py-1 rounded-full hover:bg-nightSurface text-creamMuted hover:text-cream transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================================
     3. DESKTOP IN-SCENE ANCHORED CARDS FOR REMAINING 9 DESK OBJECTS
  ========================================================================= */
  return (
    <div className="fixed inset-x-0 top-12 bottom-0 z-30 pointer-events-none">
      {/* Click outside the object/card zooms back out to the full desk */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 pointer-events-auto cursor-zoom-out bg-night/15"
      />

      {/* PHONE (#majorhub): Swipeable real screenshots ON the painted phone screen + side card */}
      {activeDoorId === "phone" && (
        <>
          {phoneScreenRect && (
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => handlePhoneSwipeStart(e.clientX)}
              onPointerUp={(e) => handlePhoneSwipeEnd(e.clientX)}
              style={{
                left: `${phoneScreenRect.left}px`,
                top: `${phoneScreenRect.top}px`,
                width: `${phoneScreenRect.width}px`,
                height: `${phoneScreenRect.height}px`,
                transform: "skewX(-5deg) rotateZ(2deg)",
              }}
              className="fixed z-40 pointer-events-auto rounded-[8px] overflow-hidden bg-paperStock shadow-2xl border border-white/25 cursor-grab active:cursor-grabbing select-none"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeScreen.src}
                alt={activeScreen.caption}
                draggable={false}
                className="w-full h-full object-cover block"
              />
            </div>
          )}

          <div className="fixed right-6 lg:right-12 top-[47%] -translate-y-1/2 z-40 w-[390px] max-w-[44vw] pointer-events-auto">
            <div
              role="dialog"
              aria-label="MajorHub iOS app"
              onClick={(e) => e.stopPropagation()}
              className={`rounded-2xl bg-[#101726]/96 backdrop-blur-md border border-amber/50 p-5 text-cream shadow-[0_24px_54px_rgba(3,6,14,0.68)] ${paperSlideClass}`}
            >
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-serif text-3xl text-cream leading-none">
                MajorHub
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber/15 border border-amber/50 text-xs text-amber">
                coming to the App Store
              </span>
            </div>

            <p className="text-sm text-cream/90 leading-relaxed">
              {PORTFOLIO.projects[0].oneLiner}
            </p>
            <p className="text-xs text-creamMuted mt-1.5 leading-relaxed">
              {PORTFOLIO.projects[0].detail}
            </p>

            {/* Screenshot switcher controls */}
            <div className="mt-4 pt-3 border-t border-nightBorder">
              <div className="flex items-center justify-between text-xs text-creamMuted mb-2">
                <span className="truncate">{activeScreen.caption}</span>
                <span className="shrink-0 ml-2">
                  {screenIdx + 1} / {screens.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setScreenIdx((i) => (i - 1 + screens.length) % screens.length)
                  }
                  className="px-3 py-1 rounded bg-nightSurface hover:bg-nightCard border border-nightBorder text-xs text-cream"
                >
                  Prev screen
                </button>
                <div className="flex items-center gap-1.5">
                  {screens.map((s, idx) => (
                    <button
                      key={s.src}
                      type="button"
                      aria-label={`MajorHub screen ${idx + 1}`}
                      onClick={() => setScreenIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === screenIdx
                          ? "w-5 bg-amber"
                          : "w-2 bg-creamMuted/35"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setScreenIdx((i) => (i + 1) % screens.length)}
                  className="px-3 py-1 rounded bg-nightSurface hover:bg-nightCard border border-nightBorder text-xs text-cream"
                >
                  Next screen
                </button>
              </div>
            </div>

              <PanelNavFooter
                onPrev={onPrevDoor}
                onNext={onNextDoor}
                onClose={onClose}
              />
            </div>
          </div>
        </>
      )}

      {/* HOMELAB (#homelab): Paper Hardware Tag Card anchored right next to ZimaBoard & Pi */}
      {activeDoorId === "homelab" && (
        <div className="fixed right-6 lg:right-14 top-[49%] -translate-y-1/2 z-40 w-[430px] max-w-[46vw] pointer-events-auto">
          <div
            role="dialog"
            aria-label="Homelab and Tolu hardware spec"
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[calc(100dvh-132px)] overflow-y-auto rounded-xl bg-paperStock text-ink p-5 sm:p-6 shadow-polaroid border-2 border-[#D4C7AD] ${paperSlideClass}`}
          >
          {/* Paper tag brass eyelet hole */}
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-dashed border-ink/25">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full bg-[#121929] border-2 border-[#B39562]"
              />
              <h2 className="font-serif text-3xl text-ink leading-none">
                {PORTFOLIO.homelabSpec.heading}
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-ink text-paperStock text-xs font-medium">
              {PORTFOLIO.homelabSpec.status}
            </span>
          </div>

          <div className="space-y-3 text-sm">
            {PORTFOLIO.homelabSpec.whatRunsWhere.map((item) => (
              <div
                key={item.node}
                className="pb-2.5 border-b border-dashed border-ink/15"
              >
                <p className="font-semibold text-ink">{item.node}</p>
                <p className="text-xs text-ink/85 leading-relaxed mt-0.5">
                  {item.role}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3">
            <p className="text-[11px] uppercase tracking-wider text-inkMuted font-semibold mb-1.5">
              Hardware on desk
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PORTFOLIO.homelabSpec.hardware.map((hw) => (
                <span
                  key={hw}
                  className="px-2 py-0.5 rounded bg-[#E6DBC4] text-ink text-xs"
                >
                  {hw}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onTriggerToluTalk}
            className="mt-4 w-full min-h-[38px] px-4 py-2 rounded-lg bg-[#112030] hover:bg-[#172C42] text-[#8BE3F5] text-xs font-semibold transition-colors"
          >
            Say hey to Tolu — make Pi face talk
          </button>

            <PanelNavFooter
              onPrev={onPrevDoor}
              onNext={onNextDoor}
              onClose={onClose}
              lightTheme
            />
          </div>
        </div>
      )}

      {/* BADGE (#experience): Styled like the back of the hanging ID badge */}
      {activeDoorId === "badge" && (
        <div className="fixed right-6 lg:right-14 top-[49%] -translate-y-1/2 z-40 w-[450px] max-w-[48vw] pointer-events-auto">
          <div
            role="dialog"
            aria-label="9-to-5 Experience"
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[calc(100dvh-132px)] overflow-y-auto rounded-2xl bg-paperStock text-ink p-5 sm:p-6 shadow-polaroid border-2 border-[#D4C8B0] ${paperSlideClass}`}
          >
          {/* Punched lanyard slot cutout at top of badge back */}
          <div
            aria-hidden="true"
            className="w-16 h-2.5 rounded-full bg-[#0F1624] border border-ink/25 mx-auto mb-4 shadow-inner"
          />

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-3xl text-ink leading-tight">
              {PORTFOLIO.work.role.title}
            </h2>
            <span className="text-xs font-medium text-inkMuted">
              {PORTFOLIO.work.role.period}
            </span>
          </div>

          <p className="text-sm font-semibold text-[#8A5212] mt-0.5 mb-2.5">
            {PORTFOLIO.work.role.employer}
          </p>

          <p className="text-xs text-ink/90 leading-relaxed mb-3">
            {PORTFOLIO.work.role.summary}
          </p>

          <ul className="space-y-2 text-xs text-ink/90 leading-relaxed list-disc pl-4 border-t border-ink/15 pt-3">
            {PORTFOLIO.work.role.highlights.map((bullet, idx) => (
              <li key={idx}>{bullet}</li>
            ))}
          </ul>

          <div className="mt-3.5 pt-3 border-t border-ink/15">
            <p className="text-[11px] uppercase tracking-wider text-inkMuted font-semibold mb-1.5">
              Tools &amp; Platforms
            </p>
            <div className="flex flex-wrap gap-1">
              {PORTFOLIO.work.role.tools.map((tool) => (
                <span
                  key={tool}
                  className="px-2 py-0.5 rounded bg-[#E7DCC7] text-ink text-[11px]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {hasResumePdf && (
            <div className="mt-4">
              <a
                href={PORTFOLIO.meta.resumePdfPath}
                download
                className="inline-flex items-center px-4 py-2 rounded-lg bg-ink text-paperStock text-xs font-semibold hover:bg-ink/90 transition-colors"
              >
                Download resume
              </a>
            </div>
          )}

            <PanelNavFooter
              onPrev={onPrevDoor}
              onNext={onNextDoor}
              onClose={onClose}
              lightTheme
            />
          </div>
        </div>
      )}

      {/* WALL FRAMES (#credentials): Diploma & Certificate Placard */}
      {activeDoorId === "frames" && (
        <div className="fixed right-8 lg:right-16 top-[47%] -translate-y-1/2 z-40 w-[420px] max-w-[46vw] pointer-events-auto">
          <div
            role="dialog"
            aria-label="Education and certification"
            onClick={(e) => e.stopPropagation()}
            className={`rounded-2xl bg-paperStock text-ink p-6 shadow-polaroid border-2 border-[#D4C7AD] ${paperSlideClass}`}
          >
          <div className="pb-4 border-b border-ink/15">
            <p className="text-[11px] uppercase tracking-wider text-inkMuted font-semibold mb-1">
              Education
            </p>
            <h2 className="font-serif text-3xl text-ink leading-snug">
              {PORTFOLIO.work.education.school}
            </h2>
            <p className="text-sm text-ink/90 mt-1">
              {PORTFOLIO.work.education.degree}
            </p>
            <p className="text-xs text-inkMuted mt-0.5">
              {PORTFOLIO.work.education.minor}
            </p>
          </div>

          <div className="pt-4">
            <p className="text-[11px] uppercase tracking-wider text-inkMuted font-semibold mb-2">
              Certifications
            </p>
            <ol className="space-y-2 text-xs text-ink/90 leading-relaxed list-decimal pl-4">
              {PORTFOLIO.work.certifications.map((cert) => (
                <li key={cert.name}>
                  <strong className="font-semibold text-ink">
                    {cert.name}
                  </strong>
                  , {cert.date}
                </li>
              ))}
            </ol>
          </div>

            <PanelNavFooter
              onPrev={onPrevDoor}
              onNext={onNextDoor}
              onClose={onClose}
              lightTheme
            />
          </div>
        </div>
      )}

      {/* NOTEBOOK (#notes): Two-page ring-binder spread with CSS 3D rotateY page flip */}
      {activeDoorId === "notebook" && (
        <div className="fixed left-6 lg:left-12 top-[47%] -translate-y-1/2 z-40 pointer-events-auto">
          <div className={paperSlideClass}>
            <RingBinderNotebook
              isMobile={false}
              prefersReducedMotion={prefersReducedMotion}
              polaroids={PORTFOLIO.notebook.polaroids}
              onPlayPageFlip={onPlayPageFlip}
              onPrevDoor={onPrevDoor}
              onNextDoor={onNextDoor}
              onClose={onClose}
            />
          </div>
        </div>
      )}

      {/* HOODIE (#ba5): Built After 5 Hang-Tag Card */}
      {activeDoorId === "hoodie" && (
        <div className="fixed right-8 lg:right-16 top-[47%] -translate-y-1/2 z-40 w-[400px] max-w-[45vw] pointer-events-auto">
          <div
            role="dialog"
            aria-label="Built After 5 clothing brand"
            onClick={(e) => e.stopPropagation()}
            className={`rounded-2xl bg-[#101623]/96 backdrop-blur-md border border-amber/50 p-6 text-cream shadow-[0_24px_54px_rgba(3,6,14,0.68)] ${paperSlideClass}`}
          >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-serif text-3xl text-cream leading-none">
              {PORTFOLIO.builtAfter5.heading}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-amber/15 border border-amber/50 text-xs text-amber font-medium">
              {PORTFOLIO.builtAfter5.status}
            </span>
          </div>

          <p className="text-sm text-cream/90 leading-relaxed">
            {PORTFOLIO.builtAfter5.blurb}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <a
              href={PORTFOLIO.builtAfter5.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-amber hover:bg-amberBright text-night text-xs font-semibold transition-colors"
            >
              {PORTFOLIO.builtAfter5.siteLabel}
            </a>
            <a
              href={PORTFOLIO.builtAfter5.igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream text-xs transition-colors"
            >
              {PORTFOLIO.builtAfter5.igLabel}
            </a>
          </div>

            <PanelNavFooter
              onPrev={onPrevDoor}
              onNext={onNextDoor}
              onClose={onClose}
            />
          </div>
        </div>
      )}

      {/* CAMERA (#content): TikTok Content Slate */}
      {activeDoorId === "camera" && (
        <div className="fixed left-8 lg:left-16 top-[47%] -translate-y-1/2 z-40 w-[380px] max-w-[44vw] pointer-events-auto">
          <div
            role="dialog"
            aria-label="Tech content on TikTok"
            onClick={(e) => e.stopPropagation()}
            className={`rounded-2xl bg-[#101726]/96 backdrop-blur-md border border-amber/50 p-6 text-cream shadow-[0_24px_54px_rgba(3,6,14,0.68)] ${paperSlideClass}`}
          >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h2 className="font-serif text-3xl text-cream leading-none">
              {PORTFOLIO.contentCreator.heading}
            </h2>
            <span className="text-xs text-amber font-medium">
              {PORTFOLIO.contentCreator.handle}
            </span>
          </div>

          <p className="text-sm text-cream/90 leading-relaxed">
            {PORTFOLIO.contentCreator.blurb}
          </p>

          <div className="mt-4">
            <a
              href={PORTFOLIO.contentCreator.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-amber hover:bg-amberBright text-night text-xs font-semibold transition-colors"
            >
              Watch on TikTok ({PORTFOLIO.contentCreator.handle})
            </a>
          </div>

            <PanelNavFooter
              onPrev={onPrevDoor}
              onNext={onNextDoor}
              onClose={onClose}
            />
          </div>
        </div>
      )}

      {/* MUG / STICKY NOTE (#contact): Physical Yellow Sticky-Note Card */}
      {activeDoorId === "mug" && (
        <div className="fixed left-8 lg:left-16 top-[47%] -translate-y-1/2 z-40 w-[390px] max-w-[44vw] pointer-events-auto">
          <div
            role="dialog"
            aria-label="Contact links"
            onClick={(e) => e.stopPropagation()}
            className={`relative rounded-md bg-[#F3E289] text-[#1D1B16] p-6 shadow-polaroid border border-[#DFCC6A] ${paperSlideClass}`}
          >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-3 bg-[#E7D472]/70 rounded-t-md"
          />
          <h2 className="font-serif text-3xl text-[#1D1B16] leading-tight mt-1 mb-2">
            Want to build something together?
          </h2>
          <p className="text-xs text-[#3A3528] leading-relaxed mb-4">
            Reach out or check out current builds and content below.
          </p>

          <div className="flex flex-wrap gap-2">
            {hasEmail && (
              <a
                href={`mailto:${PORTFOLIO.contacts.email}`}
                className="px-3.5 py-1.5 rounded bg-[#1D1B16] text-[#F3E289] text-xs font-semibold"
              >
                {PORTFOLIO.contacts.email}
              </a>
            )}
            <a
              href={PORTFOLIO.contacts.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded bg-[#1D1B16] text-[#F3E289] text-xs font-semibold"
            >
              GitHub ({PORTFOLIO.contacts.githubHandle})
            </a>
            <a
              href={PORTFOLIO.contacts.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded bg-black/10 hover:bg-black/15 text-[#1D1B16] text-xs font-semibold"
            >
              TikTok ({PORTFOLIO.contacts.tiktokHandle})
            </a>
            {hasLinkedin && (
              <a
                href={PORTFOLIO.contacts.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded bg-black/10 hover:bg-black/15 text-[#1D1B16] text-xs font-semibold"
              >
                LinkedIn
              </a>
            )}
            {hasPersonalIg && (
              <a
                href={`https://instagram.com/${PORTFOLIO.contacts.personalIg.replace(
                  /^@/,
                  ""
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded bg-black/10 hover:bg-black/15 text-[#1D1B16] text-xs font-semibold"
              >
                {PORTFOLIO.contacts.personalIg}
              </a>
            )}
            <a
              href={PORTFOLIO.contacts.brandSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded bg-black/10 hover:bg-black/15 text-[#1D1B16] text-xs font-semibold"
            >
              {PORTFOLIO.contacts.brandSiteLabel}
            </a>
          </div>

            <PanelNavFooter
              onPrev={onPrevDoor}
              onNext={onNextDoor}
              onClose={onClose}
              lightTheme
            />
          </div>
        </div>
      )}

      {/* COFFEE SETUP (#about): Short About Me while the Pour-Over Brews */}
      {activeDoorId === "coffee" && (
        <div className="fixed right-8 lg:right-16 top-[47%] -translate-y-1/2 z-40 w-[430px] max-w-[46vw] pointer-events-auto">
          <div
            role="dialog"
            aria-label="About Adrian"
            onClick={(e) => e.stopPropagation()}
            className={`rounded-2xl bg-[#101726]/96 backdrop-blur-md border border-amber/50 p-6 text-cream shadow-[0_24px_54px_rgba(3,6,14,0.68)] ${paperSlideClass}`}
          >
          <h2 className="font-serif text-3xl text-cream leading-none mb-3">
            {PORTFOLIO.about.heading}
          </h2>
          <div className="space-y-2.5 text-sm text-cream/90 leading-relaxed">
            {PORTFOLIO.about.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="pt-3.5 mt-3.5 border-t border-nightBorder">
            <p className="text-[11px] uppercase tracking-wider text-creamMuted font-semibold mb-2">
              Certifications
            </p>
            <ol className="space-y-1.5 text-xs text-cream/90 leading-relaxed list-decimal pl-4">
              {PORTFOLIO.work.certifications.map((cert) => (
                <li key={cert.name}>
                  <strong className="font-semibold text-cream">
                    {cert.name}
                  </strong>
                  , {cert.date}
                </li>
              ))}
            </ol>
          </div>

            <PanelNavFooter
              onPrev={onPrevDoor}
              onNext={onNextDoor}
              onClose={onClose}
            />
          </div>
        </div>
      )}
    </div>
  );
}
