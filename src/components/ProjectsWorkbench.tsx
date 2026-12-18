"use client";

import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PORTFOLIO, ProjectItem } from "@/content/portfolio";
import { ProjectArtwork } from "./HandDrawnIcons";
import { RotateCcw, ExternalLink, GripHorizontal } from "lucide-react";

interface ProjectsWorkbenchProps {
  spotlightId: string | null;
  onClearSpotlight: () => void;
}

export default function ProjectsWorkbench({
  spotlightId,
  onClearSpotlight,
}: ProjectsWorkbenchProps) {
  const prefersReducedMotion = useReducedMotion();
  const [resetCounter, setResetCounter] = useState<number>(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  const [topCardId, setTopCardId] = useState<string | null>(null);
  const [hasDragged, setHasDragged] = useState<boolean>(false);

  useEffect(() => {
    const checkViewport = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    if (spotlightId) {
      setTopCardId(spotlightId);
    }
  }, [spotlightId]);

  const handleTidyDesk = () => {
    setResetCounter((c) => c + 1);
    setHasDragged(false);
    onClearSpotlight();
  };

  const canDrag = isDesktop && !prefersReducedMotion;

  const statusBadgeClasses = (tone: ProjectItem["statusTone"], onLightPaper: boolean) => {
    if (onLightPaper) {
      switch (tone) {
        case "sage":
          return "bg-[#22382C] text-[#F6EFE2] border-[#22382C]";
        case "amber":
          return "bg-[#3B2A14] text-[#FFD485] border-[#3B2A14]";
        case "terracotta":
          return "bg-[#8F391E] text-[#F6EFE2] border-[#8F391E]";
      }
    } else {
      switch (tone) {
        case "sage":
          return "bg-[#1F352A] text-[#A8DEB2] border-[#7FB088]/50";
        case "amber":
          return "bg-[#332714] text-[#FFD485] border-[#F5B857]/50";
        case "terracotta":
          return "bg-[#3A1E19] text-[#FFB89E] border-[#D96B43]/60";
      }
    }
  };

  return (
    <section
      id="projects"
      aria-labelledby="heading-projects"
      className="scroll-mt-16 py-14 sm:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header + Tidy Desk Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-amber">
              02 · workbench artifacts
            </p>
            <h2
              id="heading-projects"
              className="font-serif text-4xl sm:text-5xl text-cream mt-1"
            >
              Things built <span className="italic text-amber">after 5.</span>
            </h2>
            <p className="text-sm sm:text-base text-creamMuted mt-2 max-w-2xl">
              Polaroids, studio stickers, and torn notebook sheets from current builds.{" "}
              <span className="hidden lg:inline text-amber/90">
                Grab and drag any card around the cutting mat.
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
            {spotlightId && (
              <button
                type="button"
                onClick={onClearSpotlight}
                className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-amber/15 border border-amber text-amber font-mono text-xs hover:bg-amber/25 transition-colors"
              >
                clear spotlight ×
              </button>
            )}
            <button
              type="button"
              onClick={handleTidyDesk}
              className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream font-mono text-xs transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber" />
              <span>tidy up desk</span>
            </button>
          </div>
        </div>

        {/* Cutting-Mat Workbench Canvas */}
        <div className="workbench-mat relative rounded-2xl border border-nightBorder p-5 sm:p-8 lg:p-10 overflow-hidden shadow-2xl">
          {/* Top drafting-mat millimeter ticks */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center justify-between px-2 pb-5 mb-4 border-b border-cream/10 font-mono text-[10px] text-creamMuted/50 select-none"
          >
            <span>00 cm</span>
            <span>10</span>
            <span>20</span>
            <span>30 · CUTTING MAT A2</span>
            <span>40</span>
            <span>50</span>
            <span>60 cm</span>
          </div>

          {/* Scattered Collage Layout (Asymmetric staggered columns, NOT a uniform 3-card grid) */}
          <div
            key={resetCounter}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-7 lg:gap-8 items-start"
          >
            {PORTFOLIO.projects.map((project, idx) => {
              const isSpotlighted = spotlightId === project.id;
              const isDimmed = Boolean(spotlightId && !isSpotlighted);
              const isTop = topCardId === project.id;

              // Staggered organic column spans on desktop so the workbench reads like a real studio collage
              const colSpanClass =
                idx === 0
                  ? "lg:col-span-5"
                  : idx === 1
                  ? "lg:col-span-7"
                  : idx === 2
                  ? "lg:col-span-6"
                  : idx === 3
                  ? "lg:col-span-6"
                  : idx === 4
                  ? "lg:col-span-5"
                  : idx === 5
                  ? "lg:col-span-4"
                  : "lg:col-span-3";

              const zIndex = isTop ? 35 : isSpotlighted ? 30 : 10 + idx;

              /* ==============================================================
                 STYLE A: POLAROID PRINT (cream frame, masking tape, dark ink)
              ============================================================== */
              if (project.artifactStyle === "polaroid") {
                return (
                  <motion.article
                    key={project.id}
                    id={`project-${project.id}`}
                    drag={canDrag}
                    dragMomentum={false}
                    onMouseDown={() => setTopCardId(project.id)}
                    onDragStart={() => {
                      setTopCardId(project.id);
                      setHasDragged(true);
                    }}
                    initial={false}
                    animate={{
                      rotate: prefersReducedMotion ? 0 : project.restingRotate,
                      scale: isSpotlighted && !prefersReducedMotion ? 1.02 : 1,
                      opacity: isDimmed ? 0.55 : 1,
                    }}
                    whileHover={
                      prefersReducedMotion ? undefined : { rotate: 0, y: -4 }
                    }
                    whileDrag={{
                      scale: 1.04,
                      rotate: 0,
                      cursor: "grabbing",
                    }}
                    style={{ zIndex }}
                    className={`${colSpanClass} relative rounded-md bg-paperStock text-ink p-4 pb-5 shadow-polaroid transition-shadow ${
                      canDrag ? "cursor-grab" : ""
                    } ${
                      isSpotlighted
                        ? "ring-4 ring-amber shadow-polaroidLift"
                        : ""
                    }`}
                  >
                    {/* Translucent masking tape strip at top center */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-0.5 bg-[#EFE2BE]/90 border border-[#D4C39A] shadow-sm rotate-[-1.5deg] font-mono text-[10px] tracking-wider text-inkMuted"
                    >
                      {project.tapeLabel}
                    </div>

                    {isSpotlighted && (
                      <div className="mb-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber text-night font-mono text-[10px] font-medium uppercase">
                        <span>★ spotlighted from desk</span>
                      </div>
                    )}

                    {/* Polaroid Photo Window */}
                    <div className="w-full h-36 sm:h-40 rounded-sm overflow-hidden border border-ink/15 bg-night mb-3.5">
                      <ProjectArtwork kind={project.illustrationKey} />
                    </div>

                    {/* Handwritten-feel Serif Title + Status */}
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                      <h3 className="font-serif text-3xl text-ink leading-none">
                        {project.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono border ${statusBadgeClasses(
                          project.statusTone,
                          true
                        )}`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <p className="text-sm text-ink/90 leading-relaxed">
                      {project.oneLiner}
                    </p>
                    <p className="text-xs text-inkMuted mt-1.5 leading-relaxed">
                      {project.detail}
                    </p>

                    {/* Stack & Link Footer */}
                    <div className="mt-4 pt-3 border-t border-ink/15 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-sm bg-[#E8DEC8] text-ink font-mono text-[11px]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {project.linkHref && project.linkLabel && (
                        <a
                          href={project.linkHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onPointerDown={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#8F391E] hover:text-ink underline underline-offset-4"
                        >
                          <span>{project.linkLabel}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </motion.article>
                );
              }

              /* ==============================================================
                 STYLE B: DIE-CUT VINYL STICKER / STUDIO WOVEN TAG
              ============================================================== */
              if (project.artifactStyle === "sticker") {
                return (
                  <motion.article
                    key={project.id}
                    id={`project-${project.id}`}
                    drag={canDrag}
                    dragMomentum={false}
                    onMouseDown={() => setTopCardId(project.id)}
                    onDragStart={() => {
                      setTopCardId(project.id);
                      setHasDragged(true);
                    }}
                    initial={false}
                    animate={{
                      rotate: prefersReducedMotion ? 0 : project.restingRotate,
                      scale: isSpotlighted && !prefersReducedMotion ? 1.02 : 1,
                      opacity: isDimmed ? 0.55 : 1,
                    }}
                    whileHover={
                      prefersReducedMotion ? undefined : { rotate: 0, y: -4 }
                    }
                    whileDrag={{
                      scale: 1.04,
                      rotate: 0,
                      cursor: "grabbing",
                    }}
                    style={{ zIndex }}
                    className={`${colSpanClass} relative rounded-2xl bg-paperStock p-1.5 shadow-sticker ${
                      canDrag ? "cursor-grab" : ""
                    } ${
                      isSpotlighted
                        ? "ring-4 ring-amber shadow-polaroidLift"
                        : ""
                    }`}
                  >
                    {/* Inner dark die-cut sticker core */}
                    <div className="rounded-xl bg-[#161D2B] border-2 border-dashed border-amber/40 p-5 text-cream">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-amber">
                          {project.tapeLabel}
                        </span>
                        <div className="flex items-center gap-2">
                          {isSpotlighted && (
                            <span className="px-2 py-0.5 rounded bg-amber text-night font-mono text-[10px] font-medium uppercase">
                              ★ spotlight
                            </span>
                          )}
                          {canDrag && (
                            <GripHorizontal
                              className="w-4 h-4 text-creamMuted/50"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        <div className="sm:col-span-5 h-32 rounded-lg overflow-hidden border border-nightBorder">
                          <ProjectArtwork kind={project.illustrationKey} />
                        </div>

                        <div className="sm:col-span-7 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-serif text-3xl text-cream leading-none">
                              {project.title}
                            </h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${statusBadgeClasses(
                                project.statusTone,
                                false
                              )}`}
                            >
                              {project.status}
                            </span>
                          </div>

                          <p className="text-sm text-cream/90 leading-relaxed">
                            {project.oneLiner}
                          </p>
                          <p className="text-xs text-creamMuted leading-relaxed">
                            {project.detail}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-nightBorder flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded bg-night text-creamMuted border border-nightBorder font-mono text-[11px]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        {project.linkHref && project.linkLabel && (
                          <a
                            href={project.linkHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onPointerDown={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber text-night hover:bg-amberBright font-mono text-xs font-medium transition-colors"
                          >
                            <span>{project.linkLabel}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              }

              /* ==============================================================
                 STYLE C: TORN SPIRAL-NOTEBOOK SHEET (ruled paper, margin rule)
              ============================================================== */
              return (
                <motion.article
                  key={project.id}
                  id={`project-${project.id}`}
                  drag={canDrag}
                  dragMomentum={false}
                  onMouseDown={() => setTopCardId(project.id)}
                  onDragStart={() => {
                    setTopCardId(project.id);
                    setHasDragged(true);
                  }}
                  initial={false}
                  animate={{
                    rotate: prefersReducedMotion ? 0 : project.restingRotate,
                    scale: isSpotlighted && !prefersReducedMotion ? 1.02 : 1,
                    opacity: isDimmed ? 0.55 : 1,
                  }}
                  whileHover={
                    prefersReducedMotion ? undefined : { rotate: 0, y: -4 }
                  }
                  whileDrag={{
                    scale: 1.04,
                    rotate: 0,
                    cursor: "grabbing",
                  }}
                  style={{ zIndex }}
                  className={`${colSpanClass} notebook-rules relative rounded-b-lg rounded-t-sm text-ink pt-7 pb-5 px-5 pl-8 shadow-polaroid border border-[#D8CEB8] ${
                    canDrag ? "cursor-grab" : ""
                  } ${
                    isSpotlighted
                      ? "ring-4 ring-amber shadow-polaroidLift"
                      : ""
                  }`}
                >
                  {/* Punched spiral holes along top edge */}
                  <div
                    aria-hidden="true"
                    className="absolute top-2 left-4 right-4 flex items-center justify-between pointer-events-none"
                  >
                    {Array.from({ length: 9 }).map((_, holeIdx) => (
                      <span
                        key={holeIdx}
                        className="w-2.5 h-2.5 rounded-full bg-[#131A29] border border-ink/20"
                      />
                    ))}
                  </div>

                  {/* Red notebook left margin line */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-5 w-[1.5px] bg-[#D96B43]/55"
                  />

                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#8F391E]">
                        {project.tapeLabel}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono border ${statusBadgeClasses(
                          project.statusTone,
                          true
                        )}`}
                      >
                        {project.status}
                      </span>
                    </div>

                    {isSpotlighted && (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber text-night font-mono text-[10px] font-medium uppercase">
                        ★ spotlighted from desk
                      </div>
                    )}

                    <h3 className="font-serif text-3xl text-ink leading-none">
                      {project.title}
                    </h3>

                    <div className="h-28 rounded overflow-hidden border border-ink/15 my-2">
                      <ProjectArtwork kind={project.illustrationKey} />
                    </div>

                    <p className="text-sm text-ink/90 leading-relaxed">
                      {project.oneLiner}
                    </p>
                    <p className="text-xs text-inkMuted leading-relaxed">
                      {project.detail}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-sm bg-[#E8DEC8] text-ink font-mono text-[11px]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {project.linkHref && project.linkLabel && (
                        <a
                          href={project.linkHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onPointerDown={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#8F391E] hover:text-ink underline underline-offset-4"
                        >
                          <span>{project.linkLabel}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
