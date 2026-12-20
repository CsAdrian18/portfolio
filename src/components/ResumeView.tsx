"use client";

import React from "react";
import { PORTFOLIO, isFilledValue } from "@/content/portfolio";
import { GLOBE_COUNTER_LABEL } from "@/data/places";
import PlacesListView from "./PlacesListView";

interface ResumeViewProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * Plain, fast, accessible one-page HTML version of all portfolio content.
 * Always mounted in the DOM for screen readers and SEO; shown full-screen
 * when "Resume view" (#resume) is toggled open.
 */
export default function ResumeView({ visible, onClose }: ResumeViewProps) {
  const hasResumePdf = isFilledValue(PORTFOLIO.meta.resumePdfPath);
  const hasEmail = isFilledValue(PORTFOLIO.contacts.email);
  const hasLinkedin = isFilledValue(PORTFOLIO.contacts.linkedinUrl);
  const hasPersonalIg = isFilledValue(PORTFOLIO.contacts.personalIg);

  return (
    <div
      id="resume-view"
      aria-label="Adrian Williams — One-page resume and portfolio summary"
      className={
        visible
          ? "fixed inset-0 z-50 overflow-y-auto bg-night text-cream"
          : "sr-only"
      }
    >
      <div className="resume-container max-w-4xl mx-auto px-5 sm:px-8 py-7 sm:py-10">
        {/* Top "Back to the desk" link bar */}
        <div className="print-hidden mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono text-amber hover:text-amberBright transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span>Back to the desk</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[32px] px-3 py-1 rounded-lg bg-nightSurface hover:bg-nightCard border border-nightBorder text-creamMuted hover:text-cream text-xs font-mono transition-colors"
          >
            Print 1-page resume
          </button>
        </div>

        {/* Header inside Resume View */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-nightBorder">
          <div>
            <h1 className="font-serif text-4xl sm:text-5xl text-cream leading-none">
              {PORTFOLIO.meta.name}
            </h1>
            <p className="font-mono text-xs sm:text-sm text-amber mt-2">
              {PORTFOLIO.meta.roleLine}
            </p>
          </div>

          <div className="print-hidden flex flex-wrap items-center gap-2.5">
            {hasResumePdf && (
              <a
                href={PORTFOLIO.meta.resumePdfPath}
                download
                className="min-h-[36px] inline-flex items-center px-4 py-1.5 rounded-lg bg-amber hover:bg-amberBright text-night text-xs font-semibold transition-colors"
              >
                Download resume PDF
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[36px] px-4 py-1.5 rounded-lg bg-nightSurface hover:bg-nightCard border border-amber/60 text-cream text-xs font-medium transition-colors"
            >
              Back to the desk
            </button>
          </div>
        </div>

        {/* Contact & Links Row */}
        <div className="py-4 border-b border-nightBorder/70 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-creamMuted">
          {hasEmail && (
            <a
              href={`mailto:${PORTFOLIO.contacts.email}`}
              className="text-cream hover:text-amber underline underline-offset-4"
            >
              {PORTFOLIO.contacts.email}
            </a>
          )}
          <a
            href={PORTFOLIO.contacts.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream hover:text-amber underline underline-offset-4"
          >
            GitHub ({PORTFOLIO.contacts.githubHandle})
          </a>
          {hasLinkedin && (
            <a
              href={PORTFOLIO.contacts.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cream hover:text-amber underline underline-offset-4"
            >
              LinkedIn
            </a>
          )}
          <a
            href={PORTFOLIO.contacts.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream hover:text-amber underline underline-offset-4"
          >
            TikTok ({PORTFOLIO.contacts.tiktokHandle})
          </a>
          <a
            href={PORTFOLIO.contacts.brandSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream hover:text-amber underline underline-offset-4"
          >
            {PORTFOLIO.contacts.brandSiteLabel}
          </a>
          <a
            href={PORTFOLIO.contacts.brandIgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream hover:text-amber underline underline-offset-4"
          >
            {PORTFOLIO.contacts.brandIg}
          </a>
          {hasPersonalIg && (
            <a
              href={`https://instagram.com/${PORTFOLIO.contacts.personalIg.replace(
                /^@/,
                ""
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cream hover:text-amber underline underline-offset-4"
            >
              {PORTFOLIO.contacts.personalIg}
            </a>
          )}
        </div>

        {/* About */}
        <section aria-labelledby="rv-about" className="py-8 border-b border-nightBorder/70">
          <h2 id="rv-about" className="font-serif text-3xl text-cream mb-3">
            About
          </h2>
          <div className="space-y-2.5 text-sm sm:text-base text-cream/90 leading-relaxed max-w-3xl">
            {PORTFOLIO.about.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </section>

        {/* Experience + Education & Certification */}
        <section aria-labelledby="rv-work" className="py-8 border-b border-nightBorder/70">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7">
              <h2 id="rv-work" className="font-serif text-3xl text-cream mb-4">
                Experience
              </h2>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl text-cream">
                  {PORTFOLIO.work.role.title}
                </h3>
                <span className="text-xs text-creamMuted">
                  {PORTFOLIO.work.role.period}
                </span>
              </div>
              <p className="text-sm text-amber font-medium mt-0.5 mb-3">
                {PORTFOLIO.work.role.employer}
              </p>
              <p className="text-sm text-cream/90 leading-relaxed mb-4">
                {PORTFOLIO.work.role.summary}
              </p>
              <ul className="space-y-2.5 text-sm text-creamMuted leading-relaxed list-disc pl-5">
                {PORTFOLIO.work.role.highlights.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-5 md:border-l md:border-nightBorder/70 md:pl-8 space-y-6">
              <div>
                <h2 className="font-serif text-3xl text-cream mb-3">
                  Education
                </h2>
                <p className="font-serif text-xl text-cream">
                  {PORTFOLIO.work.education.school}
                </p>
                <p className="text-sm text-cream/90 mt-1">
                  {PORTFOLIO.work.education.degree}
                </p>
                <p className="text-sm text-creamMuted mt-0.5">
                  {PORTFOLIO.work.education.minor}
                </p>
              </div>

              <div className="pt-5 border-t border-nightBorder/70">
                <h2 className="font-serif text-3xl text-cream mb-3">
                  Certification
                </h2>
                {PORTFOLIO.work.certifications.map((c) => (
                  <div key={c.name}>
                    <p className="font-serif text-xl text-cream">{c.name}</p>
                    <p className="text-xs text-creamMuted mt-0.5">
                      {c.issuer} ({c.status})
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-5 border-t border-nightBorder/70">
                <h3 className="text-xs uppercase tracking-wider text-creamMuted mb-2">
                  Core Tools
                </h3>
                <p className="text-sm text-creamMuted leading-relaxed">
                  {PORTFOLIO.work.role.tools.join(", ")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Projects */}
        <section aria-labelledby="rv-projects" className="py-8 border-b border-nightBorder/70">
          <h2 id="rv-projects" className="font-serif text-3xl text-cream mb-5">
            Projects
          </h2>
          <div className="resume-projects-grid grid grid-cols-1 md:grid-cols-2 gap-6">
            {PORTFOLIO.projects.map((proj) => (
              <article
                key={proj.id}
                className="pt-3 border-t border-nightBorder/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                    <h3 className="font-serif text-2xl text-cream">
                      {proj.title}
                    </h3>
                    <span className="font-mono text-[11px] text-amber">
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-sm text-cream/90 leading-relaxed">
                    {proj.oneLiner}
                  </p>
                  <p className="resume-project-detail text-xs text-creamMuted mt-1.5 leading-relaxed">
                    {proj.detail}
                  </p>
                </div>

                <div className="mt-2.5 pt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-creamMuted">
                  <span>{proj.stack.join(" · ")}</span>
                  {proj.linkHref && proj.linkLabel && (
                    <a
                      href={proj.linkHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="print-hidden text-amber hover:text-amberBright underline underline-offset-4 font-sans font-medium"
                    >
                      {proj.linkLabel}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Notes (screen only so print stays a crisp 1-page resume) */}
        <section
          aria-labelledby="rv-notes"
          className="print-hidden py-8 border-b border-nightBorder/70"
        >
          <h2 id="rv-notes" className="font-serif text-3xl text-cream mb-5">
            Notes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PORTFOLIO.notebook.entries.map((entry) => (
              <article key={entry.id} className="pt-3 border-t border-nightBorder/80">
                <p className="text-xs text-creamMuted mb-1">{entry.tag}</p>
                <h3 className="font-serif text-xl text-cream leading-snug mb-1.5">
                  {entry.title}
                </h3>
                <p className="text-sm text-creamMuted leading-relaxed">
                  {entry.note}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Travel / Places (screen shows full list; print shows concise 1-line summary) */}
        <section aria-labelledby="rv-travel" className="print-hidden py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <h2 id="rv-travel" className="font-serif text-3xl text-cream">
              {PORTFOLIO.journey.heading}
            </h2>
            <span className="text-sm text-cream">{GLOBE_COUNTER_LABEL}</span>
          </div>
          <PlacesListView />
        </section>
      </div>
    </div>
  );
}
