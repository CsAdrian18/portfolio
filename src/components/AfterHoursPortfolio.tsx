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
  StylizedAdrianPortrait,
} from "./HandDrawnIcons";
import {
  FileDown,
  ArrowUpRight,
  ShieldCheck,
  GraduationCap,
  Award,
  Sparkles,
  Menu,
  X,
} from "lucide-react";

export default function AfterHoursPortfolio() {
  const [spotlightProjectId, setSpotlightProjectId] = useState<string | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [headshotFallback, setHeadshotFallback] = useState<boolean>(false);

  const handleSelectObject = useCallback(
    (targetSection: string, projectId?: string) => {
      setMobileMenuOpen(false);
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

  const hasResume = isFilledValue(PORTFOLIO.meta.resumePdfPath);
  const hasEmail = isFilledValue(PORTFOLIO.contacts.email);
  const hasLinkedin = isFilledValue(PORTFOLIO.contacts.linkedinUrl);
  const hasPersonalIg = isFilledValue(PORTFOLIO.contacts.personalIg);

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
          - Desktop/Tablet (md+): crisp inline editorial links, zero overflow
          - Mobile (< md): clean brand + compact menu toggle (never clips text)
      ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-nightBorder/80 bg-night/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <a
            href="#desk"
            onClick={() => setMobileMenuOpen(false)}
            className="font-serif text-xl sm:text-2xl text-cream hover:text-amber transition-colors shrink-0"
          >
            {PORTFOLIO.meta.name}
          </a>

          {/* Tablet & Desktop inline links */}
          <nav
            aria-label="Primary portfolio sections"
            className="hidden md:flex items-center gap-1 lg:gap-3"
          >
            {PORTFOLIO.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setSpotlightProjectId(null)}
                className="px-2 py-1 rounded font-serif text-base lg:text-lg text-creamMuted hover:text-amber transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#work"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-nightSurface hover:bg-nightCard border border-amber/50 text-amber font-mono text-[11px] sm:text-xs transition-colors"
            >
              <span>recruiter</span>
              <span className="hidden lg:inline">view</span>
              <span>↓</span>
            </a>

            {/* Mobile compact menu toggle button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-nightSurface border border-nightBorder text-cream font-mono text-xs"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4 text-amber" />
              ) : (
                <Menu className="w-4 h-4 text-amber" />
              )}
              <span>menu</span>
            </button>
          </div>
        </div>

        {/* Mobile expandable section drawer */}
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
                className="px-3 py-2 rounded-lg bg-nightSurface border border-nightBorder/70 font-serif text-lg text-cream hover:border-amber transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {/* ===================================================================
            HERO — ADRIAN'S DESK, AFTER HOURS (Cinematic 11pm Interactive Scene)
        =================================================================== */}
        <DeskScene onSelectObject={handleSelectObject} />

        {/* ===================================================================
            SECTION 1 — CONVERSATIONAL INTRO (Vivian-style + Compact Polaroid)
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
                  {PORTFOLIO.intro.kicker}
                </p>

                <p className="font-serif text-2xl sm:text-3xl lg:text-[2.1rem] text-cream leading-[1.46] tracking-tight">
                  hi, i&apos;m <span className="text-amber italic">Adrian</span> — a
                  third-culture kid{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("journey")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-amberBright transition-transform hover:-translate-y-0.5"
                    aria-label="View third-culture kid 3D globe"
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
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineKeycardDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>identities &amp; access</span>
                  </button>{" "}
                  secure. after 5, i turn the desk lamp on and build things:{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "majorhub")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlinePhoneDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>an iOS app</span>
                  </button>
                  ,{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "tolu")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlinePiDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>a local AI assistant</span>
                  </button>
                  ,{" "}
                  <button
                    type="button"
                    onClick={() => handleSelectObject("projects", "homelab")}
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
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
                    className="inline-flex items-center gap-1.5 align-middle px-2.5 py-0.5 mx-0.5 rounded-full bg-nightSurface border border-nightBorder hover:border-amber text-sm font-mono text-cream transition-transform hover:-translate-y-0.5"
                  >
                    <InlineHoodieDoodle className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>a clothing brand</span>
                  </button>
                  .
                </p>

                <p className="font-mono text-xs text-creamMuted">
                  tip: every little illustrated chip above is clickable too.
                </p>
              </div>

              {/* Right 4 Columns: Compact Polaroid Portrait Frame (not oversized, subtle grain)
                  Automatically displays /assets/headshot.jpg once dropped in; falls back to our
                  custom stylized portrait (glasses, dark hair, light mustache, suit & burgundy tie) */}
              <div className="lg:col-span-4 flex justify-center lg:justify-end">
                <figure className="relative w-52 sm:w-56 rounded-md bg-paperStock text-ink p-3 pb-4 shadow-polaroid -rotate-1">
                  {/* Small strip of masking tape */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#EFE2BE]/90 border border-[#D4C39A] rotate-[1.5deg]"
                  />

                  <div className="relative w-full aspect-[8/9] rounded-sm overflow-hidden bg-[#151F33] border border-ink/15">
                    {!headshotFallback ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={PORTFOLIO.meta.headshotPath}
                        alt="Portrait of Adrian Williams"
                        onError={() => setHeadshotFallback(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <StylizedAdrianPortrait className="w-full h-full" />
                    )}
                    {/* Subtle analog film grain over portrait */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay bg-[radial-gradient(#000_1px,transparent_0)] [background-size:3px_3px]"
                    />
                  </div>

                  <figcaption className="mt-2.5 font-serif italic text-base text-ink text-center leading-tight">
                    {PORTFOLIO.intro.photoCaption}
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
            SECTION 3 — WORK / SKILLS (Recruiter-Friendly, Clean & Accurate)
        =================================================================== */}
        <section
          id="work"
          aria-labelledby="heading-work"
          className="scroll-mt-16 py-14 sm:py-20 border-t border-nightBorder/60 bg-[#0A0E19]"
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

              {/* Download Resume Button — only rendered once [RESUME_PDF] is filled so live site never shows brackets */}
              {hasResume && (
                <a
                  href={PORTFOLIO.meta.resumePdfPath}
                  download
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-amber hover:bg-amberBright text-night font-mono text-xs sm:text-sm font-medium shadow-lampGlow transition-colors self-start md:self-auto"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download resume</span>
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left 7 Columns: Experience + Education + Cert */}
              <div className="lg:col-span-7 space-y-6">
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
                    day job + after-5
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
            SECTION 4 — 3D GLOBE ("PERSON OF THE WORLD") & SPIRAL FIELD NOTEBOOK
        =================================================================== */}
        <JourneyGlobe />

        {/* ===================================================================
            SECTION 5 — WARM CONTACT (Zero visible brackets; auto-shows TODO links once filled)
        =================================================================== */}
        <section
          id="contact"
          aria-labelledby="heading-contact"
          className="scroll-mt-16 py-16 sm:py-24 border-t border-nightBorder/60"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="relative rounded-2xl border border-nightBorder bg-nightSurface p-7 sm:p-12 overflow-hidden shadow-2xl">
              {/* Decorative tilted yellow sticky note on desktop */}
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
                {hasEmail ? (
                  <>
                    email me at{" "}
                    <a
                      href={`mailto:${PORTFOLIO.contacts.email}`}
                      className="text-amber hover:text-amberBright underline decoration-amber/50 underline-offset-4"
                    >
                      {PORTFOLIO.contacts.email}
                    </a>{" "}
                    or say hi on{" "}
                  </>
                ) : (
                  <>say hi on </>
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
                    &amp;{" "}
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
                    or follow what i&apos;m building on{" "}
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

              {/* Active Social Links Bar (hides any link whose value is still a [PLACEHOLDER]) */}
              <div className="mt-8 pt-7 border-t border-nightBorder flex flex-wrap items-center gap-3">
                {hasEmail && (
                  <a
                    href={`mailto:${PORTFOLIO.contacts.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber text-night hover:bg-amberBright font-mono text-xs sm:text-sm font-medium transition-colors"
                  >
                    <span>{PORTFOLIO.contacts.email}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}

                <a
                  href={PORTFOLIO.contacts.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber text-night hover:bg-amberBright font-mono text-xs sm:text-sm font-medium transition-colors"
                >
                  <span>GitHub ({PORTFOLIO.contacts.githubHandle})</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={PORTFOLIO.contacts.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder hover:border-amber/60 text-cream font-mono text-xs sm:text-sm transition-colors"
                >
                  <span>TikTok ({PORTFOLIO.contacts.tiktokHandle})</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-amber" />
                </a>

                {hasLinkedin && (
                  <a
                    href={PORTFOLIO.contacts.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder hover:border-amber/60 text-cream font-mono text-xs sm:text-sm transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber" />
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
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder hover:border-amber/60 text-cream font-mono text-xs sm:text-sm transition-colors"
                  >
                    <span>Instagram ({PORTFOLIO.contacts.personalIg})</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber" />
                  </a>
                )}

                <a
                  href={PORTFOLIO.contacts.brandIgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder hover:border-amber/60 text-cream font-mono text-xs sm:text-sm transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber" />
                  <span>Built After 5 ({PORTFOLIO.contacts.brandIg})</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-amber" />
                </a>

                <a
                  href={PORTFOLIO.contacts.brandSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-night hover:bg-nightCard border border-nightBorder hover:border-amber/60 text-cream font-mono text-xs sm:text-sm transition-colors"
                >
                  <span>{PORTFOLIO.contacts.brandSiteLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-amber" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer (zero placeholder brackets rendered) */}
      <footer className="border-t border-nightBorder/70 py-6 bg-[#070B13]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-creamMuted">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber" />
            <span>Adrian Williams · built after hours</span>
          </div>
          <div>
            <span>11pm edition · static export</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
