"use client";

import React, { useState, useCallback } from "react";
import { PORTFOLIO, isFilledValue } from "@/content/portfolio";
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
import { Menu, X } from "lucide-react";

export default function AfterHoursPortfolio() {
  const [spotlightProjectId, setSpotlightProjectId] = useState<string | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [globeZoomTrigger, setGlobeZoomTrigger] = useState<number>(0);

  const handleSelectObject = useCallback(
    (targetSection: string, projectId?: string, fromGlobe?: boolean) => {
      setMobileMenuOpen(false);
      if (projectId) {
        setSpotlightProjectId(projectId);
      } else {
        setSpotlightProjectId(null);
      }

      if (fromGlobe) {
        setGlobeZoomTrigger((c) => c + 1);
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

  const hasResume = isFilledValue(PORTFOLIO.meta.resumePdfPath);
  const hasEmail = isFilledValue(PORTFOLIO.contacts.email);
  const hasLinkedin = isFilledValue(PORTFOLIO.contacts.linkedinUrl);
  const hasPersonalIg = isFilledValue(PORTFOLIO.contacts.personalIg);

  return (
    <div className="min-h-screen flex flex-col bg-night text-cream">
      {/* Preload priority LCP Render A AVIF */}
      <link
        rel="preload"
        as="image"
        type="image/avif"
        imageSrcSet="/scene/desk-on-1200.avif 1200w, /scene/desk-on-1800.avif 1800w, /scene/desk-on-2400.avif 2400w"
        imageSizes="(max-width: 1200px) 100vw, 1152px"
      />

      {/* Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-amber focus:text-night focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* =====================================================================
          QUIET PLAIN-TEXT NAVIGATION BAR
      ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-nightBorder/75 bg-night/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <a
            href="#desk"
            onClick={() => setMobileMenuOpen(false)}
            className="font-serif text-xl sm:text-2xl text-cream hover:text-amber transition-colors shrink-0"
          >
            {PORTFOLIO.meta.name}
          </a>

          <nav
            aria-label="Primary portfolio sections"
            className="hidden md:flex items-center gap-1.5 lg:gap-4"
          >
            {PORTFOLIO.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setSpotlightProjectId(null)}
                className="px-2 py-1 rounded font-serif text-base lg:text-lg text-creamMuted hover:text-cream transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#work"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center px-3 py-1 rounded-full bg-nightSurface hover:bg-nightCard border border-nightBorder text-xs text-cream transition-colors"
            >
              Experience
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              className="md:hidden inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-nightSurface border border-nightBorder text-cream text-xs"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4 text-cream" />
              ) : (
                <Menu className="w-4 h-4 text-cream" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile portfolio sections"
            className="md:hidden border-t border-nightBorder bg-[#0B101D] px-4 py-3 grid grid-cols-2 gap-2"
          >
            {PORTFOLIO.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => {
                  setSpotlightProjectId(null);
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2.5 rounded-lg bg-nightSurface border border-nightBorder/70 font-serif text-lg text-cream hover:border-amber/60 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {/* ===================================================================
            HERO — PAINTED GOUACHE DESK SCENE + CODE INTERACTION LAYER
        =================================================================== */}
        <DeskScene onSelectObject={handleSelectObject} />

        {/* ===================================================================
            SECTION 1 — CONVERSATIONAL INTRO + REAL PHOTO IN POLAROID
        =================================================================== */}
        <section
          id="intro"
          aria-label="Introduction"
          className="scroll-mt-16 py-14 sm:py-18 border-t border-nightBorder/60"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-8">
                <p className="font-serif text-2xl sm:text-3xl lg:text-[2.05rem] text-cream leading-[1.48] tracking-tight">
                  hi, i&apos;m Adrian — a third-culture kid{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("journey", undefined, true)}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber/70 text-sm font-sans text-cream transition-transform hover:-translate-y-0.5"
                    aria-label="View 3D globe of places lived"
                  >
                    <InlineGlobeDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>5 countries</span>
                  </button>{" "}
                  who grew up between Panama, Germany, Nigeria, Saudi Arabia, and
                  Spain. by day, i work as a Technical Support Analyst for local
                  government in FL, keeping people&apos;s{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("work")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber/70 text-sm font-sans text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineKeycardDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>identities &amp; access</span>
                  </button>{" "}
                  secure. after 5, i turn the desk lamp on and build things:{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "majorhub")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber/70 text-sm font-sans text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlinePhoneDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>an iOS app</span>
                  </button>
                  ,{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "tolu")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber/70 text-sm font-sans text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlinePiDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>a local AI assistant</span>
                  </button>
                  ,{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "homelab")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber/70 text-sm font-sans text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineServerDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>a homelab</span>
                  </button>
                  , and{" "}
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectObject("projects", "built-after-5")
                    }
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber/70 text-sm font-sans text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineHoodieDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>a clothing brand</span>
                  </button>
                  .
                </p>
              </div>

              {/* Real Headshot Photo in a Compact Polaroid Frame (not oversized, subtle grain) */}
              <div className="lg:col-span-4 flex justify-center lg:justify-end">
                <figure className="relative w-44 sm:w-48 rounded-md bg-paperStock text-ink p-2.5 pb-3.5 shadow-polaroid -rotate-1">
                  <div
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-3.5 bg-[#EBDEC0]/90 border border-[#D3C49F] rotate-[1.5deg]"
                  />

                  <div className="relative w-full aspect-square rounded-xs overflow-hidden bg-[#121928] border border-ink/15">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={PORTFOLIO.meta.headshotPath}
                      alt="Photo of Adrian Williams"
                      width={180}
                      height={180}
                      className="w-full h-full object-cover object-[35%_center] scale-[1.14] contrast-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-overlay bg-[radial-gradient(#000_1px,transparent_0)] [background-size:3px_3px]"
                    />
                  </div>

                  <figcaption className="mt-2 font-serif text-sm text-ink text-center leading-tight">
                    {PORTFOLIO.intro.photoCaption}
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 2 — PROJECTS WORKBENCH
        =================================================================== */}
        <ProjectsWorkbench
          spotlightId={spotlightProjectId}
          onClearSpotlight={() => setSpotlightProjectId(null)}
        />

        {/* ===================================================================
            SECTION 3 — RECRUITER RESUME LAYOUT (Clean 2-Column with Dividers, No Boxes)
        =================================================================== */}
        <section
          id="work"
          aria-labelledby="heading-work"
          className="scroll-mt-16 py-16 sm:py-22 border-t border-nightBorder/60"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-nightBorder/80">
              <h2
                id="heading-work"
                className="font-serif text-4xl sm:text-5xl text-cream"
              >
                {PORTFOLIO.work.heading}
              </h2>

              {hasResume && (
                <a
                  href={PORTFOLIO.meta.resumePdfPath}
                  download
                  className="inline-flex items-center px-5 py-2.5 rounded-lg bg-amber hover:bg-amberBright text-night text-sm font-semibold transition-colors self-start sm:self-auto"
                >
                  Download resume
                </a>
              )}
            </div>

            {/* Clean Two-Column Editorial Resume Layout — Dividers Only, No Card Boxes */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-8">
              {/* Left Column: Role + Bullets */}
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-serif text-3xl text-cream">
                    {PORTFOLIO.work.role.title}
                  </h3>
                  <span className="text-sm text-creamMuted">
                    {PORTFOLIO.work.role.period}
                  </span>
                </div>

                <p className="text-sm font-medium text-amber mb-4">
                  {PORTFOLIO.work.role.employer}
                </p>

                <p className="text-sm sm:text-base text-cream/90 leading-relaxed mb-6">
                  {PORTFOLIO.work.role.summary}
                </p>

                <ul className="divide-y divide-nightBorder/60 border-t border-nightBorder/60">
                  {PORTFOLIO.work.role.highlights.map((bullet, i) => (
                    <li
                      key={i}
                      className="py-3.5 text-sm text-creamMuted leading-relaxed"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Column: Education, Certification, Tools (separated by clean horizontal dividers) */}
              <div className="lg:col-span-5 lg:border-l lg:border-nightBorder/70 lg:pl-10 divide-y divide-nightBorder/70">
                {/* Education */}
                <div className="pb-6">
                  <h3 className="text-xs uppercase tracking-wider text-creamMuted mb-2">
                    Education
                  </h3>
                  <p className="font-serif text-2xl text-cream leading-snug">
                    {PORTFOLIO.work.education.school}
                  </p>
                  <p className="text-sm text-cream/90 mt-1">
                    {PORTFOLIO.work.education.degree}
                  </p>
                  <p className="text-sm text-creamMuted mt-0.5">
                    {PORTFOLIO.work.education.minor}
                  </p>
                </div>

                {/* Certification */}
                <div className="py-6">
                  <h3 className="text-xs uppercase tracking-wider text-creamMuted mb-2">
                    Certification
                  </h3>
                  {PORTFOLIO.work.certifications.map((cert) => (
                    <div key={cert.name}>
                      <p className="font-serif text-2xl text-cream leading-snug">
                        {cert.name}
                      </p>
                      <p className="text-xs text-creamMuted mt-1">
                        {cert.issuer} ({cert.status})
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tools & Domains */}
                <div className="pt-6 space-y-4">
                  <h3 className="text-xs uppercase tracking-wider text-creamMuted">
                    Tools &amp; Domains
                  </h3>
                  {PORTFOLIO.work.skillGroups.map((group) => (
                    <div key={group.label}>
                      <p className="text-xs font-semibold text-cream mb-1">
                        {group.label}
                      </p>
                      <p className="text-sm text-creamMuted leading-relaxed">
                        {group.items.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 4 — 3D GLOBE ("PERSON OF THE WORLD") & FIELD NOTES
        =================================================================== */}
        <JourneyGlobe globeZoomTrigger={globeZoomTrigger} />

        {/* ===================================================================
            SECTION 5 — QUIET WARM CONTACT
        =================================================================== */}
        <section
          id="contact"
          aria-labelledby="heading-contact"
          className="scroll-mt-16 py-16 sm:py-24 border-t border-nightBorder/60"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-3xl">
              <h2
                id="heading-contact"
                className="font-serif text-4xl sm:text-5xl text-cream leading-tight"
              >
                Want to build something together?
              </h2>

              <p className="font-serif text-2xl sm:text-3xl text-creamMuted leading-relaxed mt-4">
                {hasEmail ? (
                  <>
                    Email me at{" "}
                    <a
                      href={`mailto:${PORTFOLIO.contacts.email}`}
                      className="text-amber hover:text-amberBright underline decoration-amber/50 underline-offset-4"
                    >
                      {PORTFOLIO.contacts.email}
                    </a>{" "}
                    or say hi on{" "}
                  </>
                ) : (
                  <>Say hi on </>
                )}
                <a
                  href={PORTFOLIO.contacts.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber hover:text-amberBright underline decoration-amber/50 underline-offset-4"
                >
                  TikTok ({PORTFOLIO.contacts.tiktokHandle})
                </a>
                {hasPersonalIg ? (
                  <>
                    {" "}
                    and{" "}
                    <a
                      href={`https://instagram.com/${PORTFOLIO.contacts.personalIg.replace(
                        /^@/,
                        ""
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cream hover:text-amber underline decoration-cream/40 underline-offset-4"
                    >
                      {PORTFOLIO.contacts.personalIg}
                    </a>
                  </>
                ) : (
                  <>
                    {" "}
                    or explore my code on{" "}
                    <a
                      href={PORTFOLIO.contacts.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cream hover:text-amber underline decoration-cream/40 underline-offset-4"
                    >
                      GitHub ({PORTFOLIO.contacts.githubHandle})
                    </a>
                  </>
                )}
                .
              </p>

              <div className="mt-8 pt-6 border-t border-nightBorder/70 flex flex-wrap items-center gap-3">
                {hasEmail && (
                  <a
                    href={`mailto:${PORTFOLIO.contacts.email}`}
                    className="px-4 py-2 rounded-lg bg-amber text-night hover:bg-amberBright text-sm font-semibold transition-colors"
                  >
                    Email Adrian
                  </a>
                )}

                <a
                  href={PORTFOLIO.contacts.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-amber text-night hover:bg-amberBright text-sm font-semibold transition-colors"
                >
                  GitHub ({PORTFOLIO.contacts.githubHandle})
                </a>

                <a
                  href={PORTFOLIO.contacts.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream text-sm transition-colors"
                >
                  TikTok ({PORTFOLIO.contacts.tiktokHandle})
                </a>

                {hasLinkedin && (
                  <a
                    href={PORTFOLIO.contacts.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream text-sm transition-colors"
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
                    className="px-4 py-2 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream text-sm transition-colors"
                  >
                    Instagram ({PORTFOLIO.contacts.personalIg})
                  </a>
                )}

                <a
                  href={PORTFOLIO.contacts.brandSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream text-sm transition-colors"
                >
                  Built After 5
                </a>

                <a
                  href={PORTFOLIO.contacts.brandIgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-cream text-sm transition-colors"
                >
                  {PORTFOLIO.contacts.brandIg}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-nightBorder/60 py-6 bg-[#070B13]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-creamMuted">
          <span>Adrian Williams</span>
          <span>Built after hours</span>
        </div>
      </footer>
    </div>
  );
}
