"use client";

import React, { useState, useCallback } from "react";
import { PORTFOLIO } from "@/content/portfolio";
import DeskScene from "./DeskScene";
import ProjectsWorkbench from "./ProjectsWorkbench";
import JourneyGlobe from "./JourneyGlobe";
import {
  InlineGlobeDoodle,
  InlineKeycardDoodle,
  InlinePhoneDoodle,
  InlinePiDoodle,
  InlineServerDoodle,
  InlineHoodieDoodle,
} from "./HandDrawnIcons";
import {
  FileDown,
  ArrowUpRight,
  ShieldCheck,
  GraduationCap,
  Award,
  Sparkles,
} from "lucide-react";

export default function AfterHoursPortfolio() {
  const [spotlightProjectId, setSpotlightProjectId] = useState<string | null>(null);

  const handleSelectObject = useCallback(
    (targetSection: string, projectId?: string) => {
      if (projectId) {
        setSpotlightProjectId(projectId);
      } else {
        setSpotlightProjectId(null);
      }

      const targetEl =
        (projectId && document.getElementById(`project-${projectId}`)) ||
        document.getElementById(targetSection);

      if (targetEl) {
        const prefersReduced =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        targetEl.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: projectId ? "center" : "start",
        });
      }
    },
    []
  );

  const resumeHref = PORTFOLIO.meta.resumePdfPath.startsWith("[")
    ? "/assets/README.txt"
    : PORTFOLIO.meta.resumePdfPath;

  return (
    <div className="min-h-screen flex flex-col bg-night text-cream">
      {/* Accessibility Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-amber focus:text-night focus:font-mono focus:text-xs"
      >
        Skip to main content
      </a>

      {/* =====================================================================
          ALWAYS-AVAILABLE PLAIN-TEXT NAVIGATION BAR
          (Accessibility + recruiters who just want direct links)
      ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-nightBorder/80 bg-night/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a
            href="#desk"
            className="font-serif text-xl sm:text-2xl text-cream hover:text-amber transition-colors shrink-0"
          >
            {PORTFOLIO.meta.name}
          </a>

          <nav
            aria-label="Primary portfolio sections"
            className="flex items-center gap-1 sm:gap-3 overflow-x-auto py-1 no-scrollbar"
          >
            {PORTFOLIO.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setSpotlightProjectId(null)}
                className="px-2 py-1 rounded font-serif text-base sm:text-lg text-creamMuted hover:text-amber transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href="#work"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-nightSurface hover:bg-nightCard border border-amber/50 text-amber font-mono text-xs transition-colors shrink-0"
          >
            <span>recruiter view</span>
            <span>↓</span>
          </a>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* ===================================================================
            HERO — ADRIAN'S DESK, AFTER HOURS (Interactive Illustrated Scene)
        =================================================================== */}
        <DeskScene onSelectObject={handleSelectObject} />

        {/* ===================================================================
            SECTION 1 — CONVERSATIONAL INTRO (Vivian-style + Hand-Drawn Icons)
        =================================================================== */}
        <section
          id="intro"
          aria-labelledby="heading-intro"
          className="scroll-mt-16 py-12 sm:py-16 border-t border-nightBorder/60"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left 8 Columns: Conversational Paragraph with Inline Hand-Drawn SVGs */}
              <div className="lg:col-span-8 space-y-5">
                <p
                  id="heading-intro"
                  className="font-mono text-xs uppercase tracking-widest text-amber"
                >
                  01 · hello from the night shift
                </p>

                <p className="font-serif text-2xl sm:text-3xl lg:text-[2.15rem] text-cream leading-[1.45] tracking-tight">
                  hi, i&apos;m <span className="text-amber italic">Adrian</span> — a
                  third-culture kid{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("journey")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-base sm:text-lg font-sans text-cream transition-transform hover:-translate-y-0.5"
                    aria-label="View third-culture kid journey map"
                  >
                    <InlineGlobeDoodle className="w-5 h-5" />
                    <span className="text-sm font-mono text-amberBright">5 countries</span>
                  </button>{" "}
                  who grew up between Panama, Germany, Nigeria, Saudi Arabia, and
                  Spain. by day, i work in IT for local government in FL, keeping
                  people&apos;s{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("work")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineKeycardDoodle className="w-5 h-5" />
                    <span>identities &amp; access</span>
                  </button>{" "}
                  secure. after 5, i turn the desk lamp on and build things:{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "majorhub")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlinePhoneDoodle className="w-5 h-5" />
                    <span>an iOS app</span>
                  </button>
                  ,{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "tolu")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlinePiDoodle className="w-5 h-5" />
                    <span>a local AI assistant</span>
                  </button>
                  ,{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "homelab")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineServerDoodle className="w-5 h-5" />
                    <span>a homelab</span>
                  </button>
                  , and{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "built-after-5")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineHoodieDoodle className="w-5 h-5" />
                    <span>a clothing brand</span>
                  </button>
                  .
                </p>

                <p className="font-mono text-xs text-creamMuted">
                  tip: every little illustrated chip above is clickable too.
                </p>
              </div>

              {/* Right 4 Columns: Stylized Avatar / Headshot Placeholder Card */}
              <div className="lg:col-span-4">
                <figure className="rounded-2xl border border-nightBorder bg-nightSurface p-4 shadow-xl max-w-sm mx-auto lg:mx-0">
                  <div className="rounded-xl bg-[#101625] border border-nightBorder/80 p-5 flex flex-col items-center text-center">
                    {/* Original Stylized Character Cameo Illustration */}
                    <svg
                      viewBox="0 0 140 130"
                      fill="none"
                      role="img"
                      aria-label="Stylized illustrated placeholder for Adrian's 3D avatar or headshot at the desk"
                      className="w-32 h-28 mb-2"
                    >
                      <circle cx="70" cy="64" r="52" fill="#F5B857" opacity="0.1" />
                      {/* Warm lamp halo behind character */}
                      <circle cx="70" cy="52" r="24" fill="#8C5A3C" />
                      {/* Curly/short clean haircut silhouette */}
                      <path
                        d="M46 49C46 30 94 30 94 49C90 39 50 39 46 49Z"
                        fill="#15171E"
                      />
                      {/* Friendly eyes & slight smile */}
                      <circle cx="62" cy="53" r="2.2" fill="#15171E" />
                      <circle cx="78" cy="53" r="2.2" fill="#15171E" />
                      <path
                        d="M65 62C68 65 72 65 75 62"
                        stroke="#15171E"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      {/* Hoodie collar & shoulders behind laptop */}
                      <path
                        d="M32 116C36 86 50 76 70 76C90 76 104 86 108 116H32Z"
                        fill="#2A2227"
                        stroke="#D96B43"
                        strokeWidth="2"
                      />
                      {/* Laptop lid held in front */}
                      <rect
                        x="46"
                        y="88"
                        width="48"
                        height="30"
                        rx="4"
                        fill="#1D283E"
                        stroke="#F6EFE2"
                        strokeWidth="1.8"
                      />
                      <circle cx="70" cy="103" r="3.5" fill="#F5B857" />
                    </svg>

                    <span className="px-2.5 py-1 rounded bg-amber/15 border border-amber/60 font-mono text-[11px] text-amber">
                      {PORTFOLIO.placeholders.avatarPhoto}
                    </span>
                  </div>

                  <figcaption className="mt-3 font-mono text-[11px] text-creamMuted text-center leading-relaxed">
                    {PORTFOLIO.intro.avatarCaption}
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 2 — PROJECTS WORKBENCH (Draggable Polaroids, Stickers, Notes)
        =================================================================== */}
        <ProjectsWorkbench
          spotlightId={spotlightProjectId}
          onClearSpotlight={() => setSpotlightProjectId(null)}
        />

        {/* ===================================================================
            SECTION 3 — WORK / SKILLS (Recruiter-Friendly, Clean & Scannable)
        =================================================================== */}
        <section
          id="work"
          aria-labelledby="heading-work"
          className="scroll-mt-16 py-14 sm:py-20 border-t border-nightBorder/60 bg-[#0C101B]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-amber">
                  03 · {PORTFOLIO.work.sectionKicker}
                </p>
                <h2
                  id="heading-work"
                  className="font-serif text-4xl sm:text-5xl text-cream mt-1"
                >
                  {PORTFOLIO.work.heading}.
                </h2>
              </div>

              {/* Download Resume Button */}
              <a
                href={resumeHref}
                download
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-amber hover:bg-amberBright text-night font-mono text-xs sm:text-sm font-medium shadow-lampGlow transition-colors self-start md:self-auto"
              >
                <FileDown className="w-4 h-4" />
                <span>Download resume</span>
                <span className="px-1.5 py-0.5 rounded bg-night/15 text-[11px]">
                  {PORTFOLIO.placeholders.resumePdf}
                </span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left 7 Columns: Experience + Education + Cert */}
              <div className="lg:col-span-7 space-y-6">
                {/* Current Role Card */}
                <article className="rounded-2xl border border-nightBorder bg-nightSurface p-6 sm:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-4 border-b border-nightBorder">
                    <div>
                      <div className="inline-flex items-center gap-2 font-mono text-xs text-sage mb-1">
                        <ShieldCheck className="w-4 h-4" />
                        <span>{PORTFOLIO.work.role.employer}</span>
                      </div>
                      <h3 className="font-serif text-3xl text-cream">
                        {PORTFOLIO.work.role.title}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-night border border-nightBorder font-mono text-xs text-amber">
                      {PORTFOLIO.work.role.period}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-cream/90 leading-relaxed mb-4">
                    {PORTFOLIO.work.role.summary}
                  </p>

                  <ul className="space-y-2.5">
                    {PORTFOLIO.work.role.highlights.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-creamMuted leading-relaxed"
                      >
                        <span className="text-amber font-mono mt-0.5">→</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>

                {/* Education & Certification Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <article className="rounded-2xl border border-nightBorder bg-nightSurface p-5 space-y-2">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-amber">
                      <GraduationCap className="w-4 h-4" />
                      <span>Education</span>
                    </div>
                    <h3 className="font-serif text-2xl text-cream leading-snug">
                      {PORTFOLIO.work.education.school}
                    </h3>
                    <p className="text-sm text-cream/90 font-medium">
                      {PORTFOLIO.work.education.degree}
                    </p>
                    <p className="text-xs text-creamMuted">
                      {PORTFOLIO.work.education.minor}
                    </p>
                  </article>

                  <article className="rounded-2xl border border-nightBorder bg-nightSurface p-5 space-y-2 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-2 font-mono text-xs text-sage">
                        <Award className="w-4 h-4" />
                        <span>Certification</span>
                      </div>
                      {PORTFOLIO.work.certifications.map((cert) => (
                        <div key={cert.name}>
                          <h3 className="font-serif text-2xl text-cream leading-snug">
                            {cert.name}
                          </h3>
                          <p className="font-mono text-xs text-creamMuted mt-1">
                            Issued by {cert.issuer} · {cert.status}
                          </p>
                        </div>
                      ))}
                    </div>
                    <p className="font-mono text-[11px] text-amber/90 pt-2">
                      drop PDF in /public/assets to wire resume button
                    </p>
                  </article>
                </div>
              </div>

              {/* Right 5 Columns: Clean Technical Skills Index */}
              <aside className="lg:col-span-5 rounded-2xl border border-nightBorder bg-nightSurface p-6 sm:p-7 space-y-6">
                <div className="flex items-center justify-between border-b border-nightBorder pb-3">
                  <h3 className="font-serif text-2xl text-cream">
                    Tools &amp; Domains
                  </h3>
                  <span className="font-mono text-xs text-creamMuted">
                    production + after-5
                  </span>
                </div>

                <div className="space-y-5">
                  {PORTFOLIO.work.skillGroups.map((group) => (
                    <div key={group.label} className="space-y-2.5">
                      <h4 className="font-mono text-xs uppercase tracking-wider text-amber">
                        {group.label}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 rounded-lg bg-night border border-nightBorder text-xs sm:text-sm text-cream"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 4 — JOURNEY GLOBE & SPIRAL FIELD NOTEBOOK
        =================================================================== */}
        <JourneyGlobe />

        {/* ===================================================================
            SECTION 5 — WARM CONTACT (Vivian-style + Sticky Note Aesthetic)
        =================================================================== */}
        <section
          id="contact"
          aria-labelledby="heading-contact"
          className="scroll-mt-16 py-16 sm:py-24 border-t border-nightBorder/60"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="relative rounded-2xl border border-nightBorder bg-nightSurface p-7 sm:p-12 overflow-hidden shadow-2xl">
              {/* Decorative tilted yellow sticky note in the upper right on desktop */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-7 right-8 w-36 p-3.5 rounded-sm bg-stickyStock text-ink shadow-md rotate-[4deg]"
              >
                <p className="font-serif italic text-lg leading-tight">
                  desk lamp&apos;s still on —
                </p>
                <p className="font-mono text-[10px] text-inkMuted mt-1">
                  always down to talk identity, local AI, or new builds.
                </p>
              </div>

              <p className="font-mono text-xs uppercase tracking-widest text-amber mb-3">
                05 · sticky note on the mug
              </p>

              <h2
                id="heading-contact"
                className="font-serif text-4xl sm:text-5xl lg:text-6xl text-cream leading-[1.08] max-w-2xl"
              >
                want to build something together?
              </h2>

              <p className="font-serif text-2xl sm:text-3xl text-creamMuted leading-relaxed mt-5 max-w-3xl">
                email me at{" "}
                <a
                  href={
                    PORTFOLIO.placeholders.email.startsWith("[")
                      ? "#contact"
                      : `mailto:${PORTFOLIO.placeholders.email}`
                  }
                  className="text-amber hover:text-amberBright underline decoration-amber/50 underline-offset-4"
                >
                  {PORTFOLIO.placeholders.email}
                </a>{" "}
                or say hi on{" "}
                <span className="text-cream">{PORTFOLIO.placeholders.personalIg}</span>{" "}
                /{" "}
                <span className="text-cream">
                  {PORTFOLIO.placeholders.tiktokHandle}
                </span>
                .
              </p>

              {/* Direct Social & Placeholder Links Bar */}
              <div className="mt-8 pt-7 border-t border-nightBorder flex flex-wrap items-center gap-3">
                <a
                  href={PORTFOLIO.placeholders.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber text-night hover:bg-amberBright font-mono text-xs sm:text-sm font-medium transition-colors"
                >
                  <span>GitHub ({PORTFOLIO.placeholders.githubHandle})</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={
                    PORTFOLIO.placeholders.linkedinUrl.startsWith("[")
                      ? "#contact"
                      : PORTFOLIO.placeholders.linkedinUrl
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder text-cream font-mono text-xs sm:text-sm transition-colors"
                >
                  <span>LinkedIn</span>
                  <span className="text-amber">{PORTFOLIO.placeholders.linkedinUrl}</span>
                </a>

                <a
                  href={
                    PORTFOLIO.placeholders.tiktokHandle.startsWith("[")
                      ? "#contact"
                      : `https://tiktok.com/${PORTFOLIO.placeholders.tiktokHandle}`
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder text-cream font-mono text-xs sm:text-sm transition-colors"
                >
                  <span>TikTok</span>
                  <span className="text-amber">{PORTFOLIO.placeholders.tiktokHandle}</span>
                </a>

                <a
                  href={
                    PORTFOLIO.placeholders.personalIg.startsWith("[")
                      ? "#contact"
                      : `https://instagram.com/${PORTFOLIO.placeholders.personalIg.replace("@", "")}`
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder text-cream font-mono text-xs sm:text-sm transition-colors"
                >
                  <span>Instagram</span>
                  <span className="text-amber">{PORTFOLIO.placeholders.personalIg}</span>
                </a>

                <a
                  href={PORTFOLIO.placeholders.brandIgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-terracotta/60 text-cream font-mono text-xs sm:text-sm transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                  <span>Built After 5 ({PORTFOLIO.placeholders.brandIg})</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-amber" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-nightBorder/70 py-6 bg-[#0A0E17]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-creamMuted">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber" />
            <span>Adrian Williams · built after hours</span>
          </div>
          <div>
            <span>domain target: {PORTFOLIO.placeholders.domain} · Cloudflare Pages static export</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
