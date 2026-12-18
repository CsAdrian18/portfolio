"use client";

import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PORTFOLIO, ProjectItem } from "@/content/portfolio";
import { ProjectArtwork } from "./HandDrawnIcons";
import { RotateCcw, GripHorizontal } from "lucide-react";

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
    onClearSpotlight();
  };

  const canDrag = isDesktop && !prefersReducedMotion;

  const statusBadgeClasses = (
    tone: ProjectItem["statusTone"],
    onLightPaper: boolean
  ) => {
    if (onLightPaper) {
      switch (tone) {
        case "sage":
          return "bg-[#203429] text-[#F4EDE0] border-[#203429]";
        case "amber":
          return "bg-[#332615] text-[#F3C378] border-[#332615]";
        case "slate":
          return "bg-[#232A38] text-[#F4EDE0] border-[#232A38]";
      }
    } else {
      switch (tone) {
        case "sage":
          return "bg-[#1C3026] text-[#A8DAB1] border-[#7DA986]/45";
        case "amber":
          return "bg-[#2D2314] text-[#F3C378] border-[#E8A951]/45";
        case "slate":
          return "bg-[#1E273B] text-[#D7DFEE] border-[#33415E]";
      }
    }
  };

  return (
    <section
      id="projects"
      aria-labelledby="heading-projects"
      className="scroll-mt-16 py-16 sm:py-20 border-t border-nightBorder/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Quiet Section Heading + Tidy Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2
              id="heading-projects"
              className="font-serif text-4xl sm:text-5xl text-cream"
            >
              Things built after 5
            </h2>
            <p className="text-sm sm:text-base text-creamMuted mt-2 max-w-2xl">
              Polaroids, studio stickers, and notebook sheets from current builds.{" "}
              <span className="hidden lg:inline">
                Drag any card across the desk mat to rearrange.
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
            {spotlightId && (
              <button
                type="button"
                onClick={onClearSpotlight}
                className="whitespace-nowrap px-3.5 py-1.5 rounded-lg bg-amber/15 border border-amber/70 text-amber text-xs font-medium hover:bg-amber/25 transition-colors"
              >
                Show all projects
              </button>
            )}
            <button
              type="button"
              onClick={handleTidyDesk}
              className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream text-xs font-medium transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-creamMuted" />
              <span>Tidy desk</span>
            </button>
          </div>
        </div>

        {/* Cutting-Mat Workbench Canvas */}
        <div className="workbench-mat relative rounded-2xl border border-nightBorder p-5 sm:p-8 lg:p-10 overflow-hidden shadow-2xl">
          <div
            key={resetCounter}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-7 lg:gap-8 items-start"
          >
            {PORTFOLIO.projects.map((project, idx) => {
              const isSpotlighted = spotlightId === project.id;
              const isDimmed = Boolean(spotlightId && !isSpotlighted);
              const isTop = topCardId === project.id;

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
                 STYLE A: POLAROID PRINT (blank masking tape, clean sans labels)
              ============================================================== */
              if (project.artifactStyle === "polaroid") {
                return (
                  <motion.article
                    key={project.id}
                    id={`project-${project.id}`}
                    drag={canDrag}
                    dragMomentum={false}
                    onMouseDown={() => setTopCardId(project.id)}
                    onDragStart={() => setTopCardId(project.id)}
                    initial={false}
                    animate={{
                      rotate: prefersReducedMotion ? 0 : project.restingRotate,
                      scale: isSpotlighted && !prefersReducedMotion ? 1.02 : 1,
                      opacity: isDimmed ? 0.52 : 1,
                    }}
                    whileHover={
                      prefersReducedMotion ? undefined : { rotate: 0, y: -3 }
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
                    {/* Clean unnumbered masking tape strip */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-4 bg-[#EBDEC0]/90 border border-[#D3C49F] shadow-xs rotate-[-1.5deg]"
                    />

                    <div className="w-full h-36 sm:h-40 rounded-sm overflow-hidden border border-ink/15 bg-night mb-3.5">
                      <ProjectArtwork kind={project.illustrationKey} />
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                      <h3 className="font-serif text-3xl text-ink leading-none">
                        {project.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-medium border ${statusBadgeClasses(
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

                    <div className="mt-4 pt-3 border-t border-ink/15 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-sm bg-[#E7DCC8] text-ink text-[11px]"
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
                          className="text-xs font-semibold text-ink hover:text-inkMuted underline underline-offset-4"
                        >
                          {project.linkLabel}
                        </a>
                      )}
                    </div>
                  </motion.article>
                );
              }

              /* ==============================================================
                 STYLE B: DIE-CUT STUDIO STICKER
              ============================================================== */
              if (project.artifactStyle === "sticker") {
                return (
                  <motion.article
                    key={project.id}
                    id={`project-${project.id}`}
                    drag={canDrag}
                    dragMomentum={false}
                    onMouseDown={() => setTopCardId(project.id)}
                    onDragStart={() => setTopCardId(project.id)}
                    initial={false}
                    animate={{
                      rotate: prefersReducedMotion ? 0 : project.restingRotate,
                      scale: isSpotlighted && !prefersReducedMotion ? 1.02 : 1,
                      opacity: isDimmed ? 0.52 : 1,
                    }}
                    whileHover={
                      prefersReducedMotion ? undefined : { rotate: 0, y: -3 }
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
                    <div className="rounded-xl bg-[#141B29] border border-dashed border-cream/25 p-5 text-cream">
                      {canDrag && (
                        <div className="flex justify-end mb-2">
                          <GripHorizontal
                            className="w-4 h-4 text-creamMuted/45"
                            aria-hidden="true"
                          />
                        </div>
                      )}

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
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClasses(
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
                              className="px-2 py-0.5 rounded bg-night text-creamMuted border border-nightBorder text-[11px]"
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
                            className="px-3 py-1 rounded-md bg-amber text-night hover:bg-amberBright text-xs font-semibold transition-colors"
                          >
                            {project.linkLabel}
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              }

              /* ==============================================================
                 STYLE C: TORN SPIRAL-NOTEBOOK SHEET
              ============================================================== */
              return (
                <motion.article
                  key={project.id}
                  id={`project-${project.id}`}
                  drag={canDrag}
                  dragMomentum={false}
                  onMouseDown={() => setTopCardId(project.id)}
                  onDragStart={() => setTopCardId(project.id)}
                  initial={false}
                  animate={{
                    rotate: prefersReducedMotion ? 0 : project.restingRotate,
                    scale: isSpotlighted && !prefersReducedMotion ? 1.02 : 1,
                    opacity: isDimmed ? 0.52 : 1,
                  }}
                  whileHover={
                    prefersReducedMotion ? undefined : { rotate: 0, y: -3 }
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
                  <div
                    aria-hidden="true"
                    className="absolute top-2 left-4 right-4 flex items-center justify-between pointer-events-none"
                  >
                    {Array.from({ length: 9 }).map((_, holeIdx) => (
                      <span
                        key={holeIdx}
                        className="w-2.5 h-2.5 rounded-full bg-[#111827] border border-ink/20"
                      />
                    ))}
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-5 w-[1.5px] bg-[#9E5B45]/45"
                  />

                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-3xl text-ink leading-none">
                        {project.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-medium border ${statusBadgeClasses(
                          project.statusTone,
                          true
                        )}`}
                      >
                        {project.status}
                      </span>
                    </div>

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
                            className="px-2 py-0.5 rounded-sm bg-[#E7DCC8] text-ink text-[11px]"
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
                          className="text-xs font-semibold text-ink hover:text-inkMuted underline underline-offset-4"
                        >
                          {project.linkLabel}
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
