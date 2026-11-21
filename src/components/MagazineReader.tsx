"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import portfolioData from "@/content/portfolio.json";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Terminal,
  Globe,
  Mail,
  FileText,
  Sparkles,
  BookOpen,
  Award,
  Camera,
  CheckCircle2,
  MapPin,
  Cpu,
  Lock,
  ExternalLink,
  Play,
} from "lucide-react";

const SPREAD_LIST = [
  { id: "spread-cover", num: "00", short: "Cover", label: portfolioData.cover.spreadNumber },
  { id: "spread-about", num: "01", short: "About", label: portfolioData.about.spreadNumber },
  { id: "spread-work", num: "02", short: "Work", label: portfolioData.work.spreadNumber },
  { id: "spread-projects", num: "03", short: "Projects", label: portfolioData.projects.spreadNumber },
  { id: "spread-content", num: "04", short: "Content", label: portfolioData.content.spreadNumber },
  { id: "spread-certificates", num: "05", short: "Certs", label: portfolioData.certificates.spreadNumber },
  { id: "spread-gallery", num: "06", short: "Gallery", label: portfolioData.gallery.spreadNumber },
  { id: "spread-contact", num: "07", short: "Contact", label: portfolioData.contact.spreadNumber },
];

export default function MagazineReader() {
  const [activeSpread, setActiveSpread] = useState<number>(0);
  const [activeCertIndex, setActiveCertIndex] = useState<number>(0);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const certCarouselRef = useRef<HTMLDivElement | null>(null);
  const wheelLockRef = useRef<boolean>(false);

  const navigateToSpread = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(SPREAD_LIST.length - 1, index));
    setActiveSpread(clamped);

    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    const deck = deckRef.current;
    const targetEl = document.getElementById(SPREAD_LIST[clamped].id);

    if (isDesktop && deck) {
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      deck.scrollTo({
        left: clamped * deck.clientWidth,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    } else if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  // Sync activeSpread on native horizontal scroll (trackpad horizontal swipe or touch)
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    const handleScroll = () => {
      if (window.innerWidth < 1024) return;
      const width = deck.clientWidth;
      if (width <= 0) return;
      const current = Math.round(deck.scrollLeft / width);
      if (current >= 0 && current < SPREAD_LIST.length) {
        setActiveSpread(current);
      }
    };

    deck.addEventListener("scroll", handleScroll, { passive: true });
    return () => deck.removeEventListener("scroll", handleScroll);
  }, []);

  // Desktop wheel-to-horizontal spread navigation with inner vertical scroll awareness
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth < 1024) return;

      // If user is scrolling inside the certificate carousel horizontally, let it scroll naturally
      const target = e.target as HTMLElement | null;
      if (target && target.closest("[data-horizontal-carousel='true']")) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          return;
        }
      }

      // Check if the cursor is inside an inner vertically scrollable spread container that still has scroll room
      const innerScrollable = target?.closest("[data-spread-body='true']") as HTMLElement | null;
      if (innerScrollable && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const canScrollDown =
          e.deltaY > 0 &&
          innerScrollable.scrollTop + innerScrollable.clientHeight <
            innerScrollable.scrollHeight - 4;
        const canScrollUp = e.deltaY < 0 && innerScrollable.scrollTop > 4;

        if (canScrollDown || canScrollUp) {
          // Let the inner column scroll vertically until it hits top/bottom edge
          return;
        }
      }

      // If vertical wheel is dominant, translate into spread flip
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && Math.abs(e.deltaY) > 18) {
        e.preventDefault();
        if (wheelLockRef.current) return;
        wheelLockRef.current = true;

        if (e.deltaY > 0) {
          navigateToSpread(activeSpread + 1);
        } else {
          navigateToSpread(activeSpread - 1);
        }

        setTimeout(() => {
          wheelLockRef.current = false;
        }, 520);
      }
    };

    deck.addEventListener("wheel", handleWheel, { passive: false });
    return () => deck.removeEventListener("wheel", handleWheel);
  }, [activeSpread, navigateToSpread]);

  // Keyboard navigation (Left / Right arrows, PageUp / PageDown, Home / End)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        navigateToSpread(activeSpread + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        navigateToSpread(activeSpread - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        navigateToSpread(0);
      } else if (e.key === "End") {
        e.preventDefault();
        navigateToSpread(SPREAD_LIST.length - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSpread, navigateToSpread]);

  // Certificate carousel helper
  const scrollCertCarousel = (direction: "prev" | "next") => {
    const total = portfolioData.certificates.items.length;
    const nextIdx =
      direction === "next"
        ? Math.min(total - 1, activeCertIndex + 1)
        : Math.max(0, activeCertIndex - 1);
    setActiveCertIndex(nextIdx);

    const container = certCarouselRef.current;
    if (container) {
      const card = container.children[nextIdx] as HTMLElement | undefined;
      if (card) {
        card.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      }
    }
  };

  const progressPercentage = ((activeSpread + 1) / SPREAD_LIST.length) * 100;

  return (
    <div className="min-h-screen lg:h-screen lg:w-screen lg:overflow-hidden flex flex-col bg-paper text-espresso">
      {/* Skip to main content link for keyboard accessibility */}
      <a
        href="#magazine-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-rust focus:text-paper focus:px-4 focus:py-2 focus:font-mono focus:text-xs"
      >
        Skip to editorial spreads
      </a>

      {/* TOP EDITORIAL MASTHEAD */}
      <header
        aria-label="Publication Masthead and Spread Index"
        className="shrink-0 border-b border-espresso/80 bg-paper/95 backdrop-blur-sm z-30"
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-4">
          {/* Left: Issue number & name */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigateToSpread(0)}
              className="group flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-rust"
              aria-label="Return to Cover Spread"
            >
              <span className="inline-block px-2 py-0.5 bg-rust text-paper font-mono text-[11px] uppercase tracking-widest font-medium">
                {portfolioData.meta.issueNumber}
              </span>
              <span className="font-serif text-lg sm:text-xl tracking-tight text-espresso group-hover:text-rust transition-colors">
                Adrian Williams
              </span>
            </button>
            <span className="hidden xl:inline-block text-rule">|</span>
            <span className="hidden xl:inline-block font-mono text-[11px] uppercase tracking-widest text-espressoMuted">
              {portfolioData.meta.volume}
            </span>
          </div>

          {/* Center: Spread Jump Navigation */}
          <nav
            aria-label="Magazine Spreads"
            className="hidden md:flex items-center gap-1 lg:gap-1.5"
          >
            {SPREAD_LIST.map((item, idx) => {
              const isCurrent = activeSpread === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSpread(idx)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-all border ${
                    isCurrent
                      ? "bg-espresso text-paper border-espresso font-medium"
                      : "bg-transparent text-espressoMuted border-transparent hover:border-rule hover:text-espresso"
                  } focus:outline-none focus-visible:ring-2 focus-visible:ring-rust`}
                >
                  <span className="text-rust mr-1">{item.num}</span>
                  <span className={isCurrent ? "text-paper" : ""}>{item.short}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Dateline & Prev/Next controls */}
          <div className="flex items-center gap-2">
            <span className="hidden 2xl:inline-block font-mono text-[11px] text-olive uppercase tracking-widest mr-2">
              Tallahassee, FL · 22
            </span>
            <button
              type="button"
              onClick={() => navigateToSpread(activeSpread - 1)}
              disabled={activeSpread === 0}
              aria-label="Previous Spread"
              className="p-1.5 border border-espresso/30 text-espresso hover:bg-sand disabled:opacity-30 disabled:pointer-events-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rust"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span
              aria-live="polite"
              className="font-mono text-xs px-2 text-espresso tabular-nums"
            >
              {String(activeSpread + 1).padStart(2, "0")} /{" "}
              {String(SPREAD_LIST.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => navigateToSpread(activeSpread + 1)}
              disabled={activeSpread === SPREAD_LIST.length - 1}
              aria-label="Next Spread"
              className="p-1.5 border border-espresso/30 text-espresso hover:bg-sand disabled:opacity-30 disabled:pointer-events-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rust"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Quick Spread Scroller */}
        <div className="flex md:hidden items-center gap-1.5 px-4 py-2 overflow-x-auto border-t border-rule bg-sand/40">
          {SPREAD_LIST.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToSpread(idx)}
              className={`shrink-0 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider border ${
                activeSpread === idx
                  ? "bg-espresso text-paper border-espresso"
                  : "bg-paper text-espressoMuted border-rule"
              }`}
            >
              {item.num} · {item.short}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN HORIZONTAL MAGAZINE DECK (Desktop: horizontal snap spreads; Mobile: vertical editorial stack) */}
      <main
        id="magazine-main"
        ref={deckRef}
        aria-label="Editorial Portfolio Spreads"
        className="magazine-deck flex-1 flex flex-col lg:flex-row lg:overflow-x-auto lg:overflow-y-hidden lg:snap-x lg:snap-mandatory"
      >
        {/* =====================================================================
            SPREAD 1 — COVER (No. 00 — Cover)
        ===================================================================== */}
        <section
          id="spread-cover"
          aria-labelledby="heading-cover"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col border-b-2 lg:border-b-0 lg:border-r border-espresso/20"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Newspaper Top Folio Rule */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-espresso">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                    {portfolioData.cover.spreadNumber}
                  </span>
                  <span className="text-rule">·</span>
                  <span className="font-mono text-xs uppercase tracking-widest text-espressoMuted">
                    {portfolioData.meta.location}
                  </span>
                </div>
                <div className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.meta.priceTag}
                </div>
              </div>
              <div className="h-[2px] bg-rust mt-[2px] mb-6" />
            </div>

            {/* Center Cover Spread Grid (Left Lead Column + Right Portrait Folio) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch my-auto">
              {/* Left 7 Columns: Giant Display Headline, Tagline, Highlights & Quick Links */}
              <div className="lg:col-span-7 flex flex-col justify-between lg:border-r lg:border-rule lg:pr-10">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-sand border border-espresso/20">
                    <span className="w-2 h-2 rounded-full bg-rust" />
                    <span className="font-mono text-xs uppercase tracking-widest text-espresso">
                      {portfolioData.meta.issueNumber} · {portfolioData.cover.role}
                    </span>
                  </div>

                  <h1
                    id="heading-cover"
                    className="font-serif text-6xl sm:text-7xl xl:text-[5.5rem] leading-[0.94] tracking-tight text-espresso"
                  >
                    {portfolioData.cover.name}
                  </h1>

                  <p className="font-serif italic text-2xl sm:text-3xl xl:text-4xl text-rust leading-snug pt-1">
                    “{portfolioData.cover.tagline}”
                  </p>

                  <p className="text-base sm:text-lg text-espressoMuted max-w-2xl leading-relaxed pt-2 border-t border-rule">
                    {portfolioData.cover.subheadline}
                  </p>
                </div>

                {/* 4-Column Newspaper Digest Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6 py-5 border-y border-espresso/80 bg-sand/35 px-4">
                  {portfolioData.cover.highlights.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="font-mono text-[11px] uppercase tracking-widest text-rust">
                        {item.label}
                      </div>
                      <div className="text-sm font-medium text-espresso leading-snug">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cover Quick Links & Turn Page CTA */}
                <div className="space-y-3">
                  <div className="font-mono text-[11px] uppercase tracking-widest text-espressoMuted">
                    In This Issue — Quick Index & Dispatches
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {portfolioData.cover.quickLinks.map((q) =>
                      typeof q.targetSpread === "number" ? (
                        <button
                          key={q.label}
                          type="button"
                          onClick={() => navigateToSpread(q.targetSpread!)}
                          className="inline-flex items-center gap-2 px-3.5 py-2 bg-espresso text-paper hover:bg-rust transition-colors font-mono text-xs uppercase tracking-wider"
                        >
                          <span>{q.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <a
                          key={q.label}
                          href={q.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-paper border border-espresso text-espresso hover:bg-sand transition-colors font-mono text-xs uppercase tracking-wider"
                        >
                          <span>{q.label}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-rust" />
                        </a>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Right 5 Columns: Editorial Portrait Plate with Magazine Caption */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <figure className="flex-1 flex flex-col border-2 border-espresso bg-sand/50 p-4 shadow-editorial">
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-espresso/30 font-mono text-[11px] uppercase tracking-widest text-espressoMuted">
                    <span>PLATE I · FRONTISPIECE</span>
                    <span className="text-rust">TALLAHASSEE, FL</span>
                  </div>

                  {/* Portrait SVG / Placeholder Frame */}
                  <div
                    role="img"
                    aria-label={portfolioData.cover.portrait.alt}
                    className="relative flex-1 min-h-[260px] lg:min-h-[310px] border border-espresso/40 bg-paper flex flex-col items-center justify-center p-6 text-center overflow-hidden"
                  >
                    {/* Subtle editorial crosshairs & framing */}
                    <div className="absolute inset-3 border border-dashed border-rule pointer-events-none" />
                    <div className="w-20 h-20 rounded-full border-2 border-rust bg-sand flex items-center justify-center mb-4">
                      <span className="font-serif text-3xl text-espresso">AW</span>
                    </div>
                    <span className="px-3 py-1 bg-rust text-paper font-mono text-xs uppercase tracking-widest mb-2">
                      {portfolioData.cover.portrait.placeholderNote}
                    </span>
                    <p className="font-serif italic text-lg text-espresso max-w-xs">
                      Adrian Williams, 22 — Technical Support Analyst & AI Builder
                    </p>
                    <p className="font-mono text-[11px] text-espressoMuted mt-2 max-w-xs">
                      Drop your portrait into <code className="text-rust">public/images/</code> &amp; update{" "}
                      <code className="text-rust">src/content/portfolio.json</code>
                    </p>
                  </div>

                  <figcaption className="mt-3 pt-2 border-t border-espresso/20 font-mono text-xs text-espressoMuted leading-relaxed">
                    {portfolioData.cover.portrait.caption}
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Bottom Spread Folio Bar */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 01 OF 08 · COVER FOLIO</span>
              <button
                type="button"
                onClick={() => navigateToSpread(1)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <span>Turn to No. 01 — About</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SPREAD 2 — ABOUT ME (No. 01 — About)
        ===================================================================== */}
        <section
          id="spread-about"
          aria-labelledby="heading-about"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col border-b-2 lg:border-b-0 lg:border-r border-espresso/20"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Spread Header */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-espresso">
                <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                  {portfolioData.about.spreadNumber}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.about.sectionKicker}
                </span>
              </div>
              <div className="h-[1px] bg-rule mt-[2px] mb-6" />
            </div>

            {/* Newspaper Multi-Column Feature Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-auto">
              {/* Left 8 Columns: Editorial Feature Story & Pull Quote */}
              <div className="lg:col-span-8 lg:border-r lg:border-rule lg:pr-10 space-y-6">
                <h2
                  id="heading-about"
                  className="font-serif text-4xl sm:text-5xl xl:text-6xl leading-[1.03] text-espresso"
                >
                  {portfolioData.about.headline}
                </h2>

                <p className="font-serif text-xl sm:text-2xl text-espresso leading-relaxed border-l-4 border-rust pl-4 py-1 bg-sand/30">
                  {portfolioData.about.leadParagraph}
                </p>

                {/* 3-Column Magazine Body Text */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 text-sm sm:text-[15px] leading-relaxed text-espresso/90">
                  {portfolioData.about.columns.map((paragraph, i) => (
                    <p
                      key={i}
                      className={i === 0 ? "editorial-dropcap" : ""}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Magazine Pull Quote */}
                <blockquote className="my-4 p-6 bg-sand/60 border-y-2 border-espresso">
                  <p className="font-serif italic text-2xl sm:text-3xl text-espresso leading-snug">
                    “{portfolioData.about.pullQuote.text}”
                  </p>
                  <footer className="mt-2 font-mono text-xs uppercase tracking-widest text-rust">
                    {portfolioData.about.pullQuote.attribution}
                  </footer>
                </blockquote>
              </div>

              {/* Right 4 Columns: Third Culture Kid Passport Stamp Card & Almanac Sidebar */}
              <aside className="lg:col-span-4 space-y-6">
                {/* Third Culture Kid Stamp Box */}
                <div className="border-2 border-espresso bg-paper p-5 shadow-editorial">
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-espresso">
                    <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                      {portfolioData.about.tckPassport.title}
                    </span>
                    <Globe className="w-4 h-4 text-olive" />
                  </div>
                  <p className="text-xs text-espressoMuted mb-4">
                    {portfolioData.about.tckPassport.subtitle}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    {portfolioData.about.tckPassport.countries.map((c, index) => (
                      <div
                        key={c.code}
                        className="flex items-center justify-between px-3 py-2 border border-rule bg-sand/40"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="px-1.5 py-0.5 bg-olive text-paper font-mono text-[10px] tracking-widest">
                            0{index + 1} · {c.code}
                          </span>
                          <span className="font-serif text-lg text-espresso">
                            {c.name}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-espressoMuted">
                          {c.note}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Biographical Almanac Table */}
                <div className="border border-espresso/60 bg-sand/30 p-5">
                  <h3 className="font-mono text-xs uppercase tracking-widest text-espresso border-b border-espresso/40 pb-2 mb-3">
                    Biographical Almanac
                  </h3>
                  <dl className="space-y-2.5 text-xs">
                    {portfolioData.about.almanac.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between gap-4 border-b border-rule/70 pb-1.5"
                      >
                        <dt className="font-mono uppercase text-espressoMuted shrink-0">
                          {row.label}
                        </dt>
                        <dd className="font-medium text-espresso text-right">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </aside>
            </div>

            {/* Bottom Spread Folio */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 02 OF 08 · PROFILE &amp; PROVENANCE</span>
              <button
                type="button"
                onClick={() => navigateToSpread(2)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <span>Turn to No. 02 — Work</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SPREAD 3 — WORK (No. 02 — Work: City of Tallahassee)
        ===================================================================== */}
        <section
          id="spread-work"
          aria-labelledby="heading-work"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col border-b-2 lg:border-b-0 lg:border-r border-espresso/20"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Spread Header */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-espresso">
                <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                  {portfolioData.work.spreadNumber}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.work.sectionKicker}
                </span>
              </div>
              <div className="h-[1px] bg-rule mt-[2px] mb-6" />
            </div>

            <div className="my-auto space-y-6">
              {/* Top Dossier Header */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-espresso">
                <div className="lg:col-span-8 space-y-2">
                  <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-rust">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{portfolioData.work.employer} · {portfolioData.work.location}</span>
                  </div>
                  <h2
                    id="heading-work"
                    className="font-serif text-4xl sm:text-5xl xl:text-6xl leading-none text-espresso"
                  >
                    {portfolioData.work.headline}
                  </h2>
                  <p className="text-base sm:text-lg text-espressoMuted max-w-3xl pt-1">
                    {portfolioData.work.summary}
                  </p>
                </div>

                <div className="lg:col-span-4 border border-espresso bg-sand/50 p-4 space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="uppercase text-espressoMuted">APPOINTMENT</span>
                    <span className="text-rust font-medium">{portfolioData.work.dates}</span>
                  </div>
                  <div className="font-serif text-xl text-espresso">
                    {portfolioData.work.role}
                  </div>
                  <p className="font-mono text-[11px] text-olive leading-relaxed">
                    {portfolioData.work.editorialNote}
                  </p>
                </div>
              </div>

              {/* Core Stack Strip */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-widest text-espressoMuted mr-2">
                  Operational Systems:
                </span>
                {portfolioData.work.coreStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 bg-paper border border-espresso font-mono text-xs text-espresso"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* 5 Operational Pillars Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 pt-2">
                {portfolioData.work.pillars.map((pillar) => (
                  <article
                    key={pillar.index}
                    className="border border-espresso bg-paper p-5 flex flex-col justify-between hover:bg-sand/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-rule">
                        <span className="font-serif text-3xl text-rust leading-none">
                          {pillar.index}
                        </span>
                        <span className="px-2 py-0.5 bg-sand font-mono text-[10px] uppercase tracking-wider text-espresso">
                          {pillar.tag}
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl text-espresso leading-snug mb-2.5">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-espressoMuted leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-rule/80 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-olive">
                      <span>City of Tallahassee</span>
                      <span>Verified Scope</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Bottom Spread Folio */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 03 OF 08 · IDENTITY &amp; ACCESS RECORD</span>
              <button
                type="button"
                onClick={() => navigateToSpread(3)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <span>Turn to No. 03 — Projects</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SPREAD 4 — PROJECTS (No. 03 — Projects: "Built to make a difference")
        ===================================================================== */}
        <section
          id="spread-projects"
          aria-labelledby="heading-projects"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col border-b-2 lg:border-b-0 lg:border-r border-espresso/20"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Spread Header */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-espresso">
                <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                  {portfolioData.projects.spreadNumber}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.projects.sectionKicker}
                </span>
              </div>
              <div className="h-[1px] bg-rule mt-[2px] mb-5" />
            </div>

            <div className="my-auto space-y-6">
              {/* Headline Bar */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-espresso">
                <div>
                  <h2
                    id="heading-projects"
                    className="font-serif text-4xl sm:text-5xl xl:text-6xl leading-none text-espresso"
                  >
                    “{portfolioData.projects.headline}”
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-espressoMuted max-w-xl">
                  {portfolioData.projects.subheadline}
                </p>
              </div>

              {/* 4 Project Cards Grid (Each with red/rust accent tag, description, stack, and GitHub [LINK]) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolioData.projects.items.map((project) => {
                  const isPlaceholderLink =
                    !project.githubUrl || project.githubUrl.startsWith("[");
                  const resolvedHref = isPlaceholderLink
                    ? "https://github.com/CsAdrian18"
                    : project.githubUrl;

                  return (
                    <article
                      key={project.id}
                      className="border-2 border-espresso bg-paper p-5 sm:p-6 shadow-editorial flex flex-col justify-between hover:border-rust transition-colors"
                    >
                      <div className="space-y-3">
                        {/* Top row: Project index & Red/Rust Accent Tag */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rule">
                          <span className="font-mono text-xs uppercase tracking-widest text-espressoMuted">
                            {project.number}
                          </span>
                          <span className="px-2.5 py-1 bg-rust text-paper font-mono text-[11px] uppercase tracking-widest font-medium">
                            {project.redTag}
                          </span>
                        </div>

                        {/* Title & subtitle */}
                        <div>
                          <h3 className="font-serif text-3xl sm:text-4xl text-espresso leading-tight">
                            {project.title}
                          </h3>
                          <p className="font-serif italic text-lg text-rust">
                            {project.subtitle}
                          </p>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-espresso/90 leading-relaxed">
                          {project.description}
                        </p>

                        {/* Bullet highlights */}
                        <ul className="space-y-1 pt-1">
                          {project.highlights.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2 text-xs text-espressoMuted"
                            >
                              <span className="text-rust font-bold">›</span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Bottom row: Stack pills + GitHub [LINK] */}
                      <div className="mt-5 pt-4 border-t border-espresso/30 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-0.5 bg-sand border border-espresso/30 font-mono text-[11px] text-espresso"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <a
                          href={resolvedHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-espresso text-paper hover:bg-rust transition-colors font-mono text-xs uppercase tracking-wider"
                        >
                          <span>
                            GitHub {isPlaceholderLink ? "[LINK]" : ""}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Bottom Spread Folio */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 04 OF 08 · SELECTED ENGINEERING WORKS</span>
              <button
                type="button"
                onClick={() => navigateToSpread(4)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <span>Turn to No. 04 — Content</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SPREAD 5 — CONTENT (No. 04 — Content: TikTok @adriandior1)
        ===================================================================== */}
        <section
          id="spread-content"
          aria-labelledby="heading-content"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col border-b-2 lg:border-b-0 lg:border-r border-espresso/20"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Spread Header */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-espresso">
                <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                  {portfolioData.content.spreadNumber}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.content.sectionKicker}
                </span>
              </div>
              <div className="h-[1px] bg-rule mt-[2px] mb-6" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto">
              {/* Left 7 Columns: Editorial Blurb, Topics & Dispatches */}
              <div className="lg:col-span-7 space-y-6 lg:border-r lg:border-rule lg:pr-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-rust text-paper font-mono text-xs uppercase tracking-widest">
                  <span>{portfolioData.content.platform} Dispatch</span>
                  <span>·</span>
                  <span>{portfolioData.content.handle}</span>
                </div>

                <h2
                  id="heading-content"
                  className="font-serif text-4xl sm:text-5xl xl:text-6xl leading-[1.02] text-espresso"
                >
                  {portfolioData.content.headline}
                </h2>

                <p className="text-base sm:text-lg text-espresso/90 leading-relaxed">
                  {portfolioData.content.blurb}
                </p>

                <blockquote className="border-l-4 border-rust pl-4 py-1 bg-sand/40 font-serif italic text-2xl text-espresso">
                  “{portfolioData.content.editorialQuote}”
                </blockquote>

                {/* 3 Editorial Beat Columns */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {portfolioData.content.topics.map((topic) => (
                    <div
                      key={topic.tag}
                      className="border border-espresso/50 bg-paper p-4 space-y-1.5"
                    >
                      <div className="font-mono text-[10px] uppercase tracking-widest text-rust">
                        {topic.tag}
                      </div>
                      <h3 className="font-serif text-xl text-espresso leading-snug">
                        {topic.title}
                      </h3>
                      <p className="text-xs text-espressoMuted leading-relaxed">
                        {topic.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 5 Columns: TikTok Embed / Link Frame & Recent Video Log */}
              <div className="lg:col-span-5 space-y-5">
                <div className="border-2 border-espresso bg-sand/50 p-6 shadow-editorial space-y-5">
                  <div className="flex items-center justify-between border-b border-espresso pb-3">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-widest text-rust">
                        ON AIR · SHORT-FORM CHANNEL
                      </div>
                      <div className="font-serif text-3xl text-espresso">
                        {portfolioData.content.handle}
                      </div>
                    </div>
                    <a
                      href={portfolioData.content.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rust text-paper hover:bg-espresso transition-colors font-mono text-xs uppercase tracking-wider"
                    >
                      <span>Follow [LINK]</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Embed / Featured Video Placeholder Frame */}
                  <div className="border border-espresso/40 bg-paper p-5 text-center space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-full bg-sand border border-espresso flex items-center justify-center">
                      <Play className="w-5 h-5 text-rust fill-rust" />
                    </div>
                    <div className="font-mono text-xs uppercase tracking-widest text-rust">
                      {portfolioData.content.embedPlaceholder}
                    </div>
                    <p className="text-xs text-espressoMuted max-w-sm mx-auto">
                      Watch tech breakdowns on enterprise identity, after-hours AI builds, and early-career engineering on TikTok.
                    </p>
                  </div>

                  {/* Featured Dispatches List */}
                  <div className="space-y-2.5">
                    <div className="font-mono text-[11px] uppercase tracking-widest text-espressoMuted">
                      Featured Broadcast Log
                    </div>
                    {portfolioData.content.featuredDispatches.map((d) => (
                      <a
                        key={d.issue}
                        href={portfolioData.content.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 p-3 border border-espresso/40 bg-paper hover:bg-espresso hover:text-paper transition-colors"
                      >
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-widest text-rust group-hover:text-sand">
                            {d.issue} · {d.duration}
                          </div>
                          <div className="font-serif text-lg leading-snug">
                            {d.title}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] uppercase tracking-wider shrink-0 text-rust group-hover:text-paper">
                          {d.link} →
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Spread Folio */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 05 OF 08 · BROADCAST &amp; COMMENTARY</span>
              <button
                type="button"
                onClick={() => navigateToSpread(5)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <span>Turn to No. 05 — Certificates</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SPREAD 6 — CERTIFICATES (No. 05 — Certificates Carousel)
        ===================================================================== */}
        <section
          id="spread-certificates"
          aria-labelledby="heading-certificates"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col border-b-2 lg:border-b-0 lg:border-r border-espresso/20"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Spread Header */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-espresso">
                <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                  {portfolioData.certificates.spreadNumber}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.certificates.sectionKicker}
                </span>
              </div>
              <div className="h-[1px] bg-rule mt-[2px] mb-6" />
            </div>

            <div className="my-auto space-y-6">
              {/* Top Header + Carousel Controls */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-espresso">
                <div>
                  <h2
                    id="heading-certificates"
                    className="font-serif text-4xl sm:text-5xl xl:text-6xl leading-none text-espresso"
                  >
                    {portfolioData.certificates.headline}
                  </h2>
                  <p className="text-sm sm:text-base text-espressoMuted mt-2 max-w-2xl">
                    {portfolioData.certificates.subheadline}
                  </p>
                </div>

                {/* Carousel Prev / Next Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-xs uppercase tracking-widest text-espressoMuted mr-2">
                    Carousel Controls
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollCertCarousel("prev")}
                    disabled={activeCertIndex === 0}
                    aria-label="Previous Certificate Card"
                    className="p-2 border border-espresso bg-paper hover:bg-sand disabled:opacity-35 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCertCarousel("next")}
                    disabled={
                      activeCertIndex ===
                      portfolioData.certificates.items.length - 1
                    }
                    aria-label="Next Certificate Card"
                    className="p-2 border border-espresso bg-paper hover:bg-sand disabled:opacity-35 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Horizontal Certificate Carousel */}
              <div
                ref={certCarouselRef}
                data-horizontal-carousel="true"
                role="region"
                aria-label="Certificates Carousel"
                className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory"
              >
                {portfolioData.certificates.items.map((cert, idx) => (
                  <article
                    key={cert.id}
                    onClick={() => setActiveCertIndex(idx)}
                    className={`snap-start shrink-0 w-[88vw] sm:w-[460px] lg:w-[500px] border-2 p-6 transition-all flex flex-col justify-between ${
                      activeCertIndex === idx
                        ? "border-espresso bg-paper shadow-editorial"
                        : "border-espresso/50 bg-sand/30 hover:border-espresso"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-rule">
                        <span className="px-2.5 py-1 bg-rust text-paper font-mono text-[11px] uppercase tracking-widest">
                          {cert.status}
                        </span>
                        <span className="font-mono text-xs text-espressoMuted">
                          No. 0{idx + 1}
                        </span>
                      </div>

                      {/* Certificate Image / Scan Placeholder Plate */}
                      <div
                        role="img"
                        aria-label={cert.imagePlaceholder}
                        className="h-44 border border-dashed border-espresso/50 bg-sand/50 flex flex-col items-center justify-center p-4 text-center"
                      >
                        <Award className="w-8 h-8 text-rust mb-2" />
                        <span className="font-mono text-xs text-espresso font-medium">
                          {cert.imagePlaceholder}
                        </span>
                        <span className="font-mono text-[10px] text-espressoMuted mt-1">
                          Place scan in public/images/certs/
                        </span>
                      </div>

                      <div>
                        <h3 className="font-serif text-3xl text-espresso leading-tight">
                          {cert.title}
                        </h3>
                        <p className="font-mono text-xs text-olive mt-1">
                          {cert.issuer}
                        </p>
                      </div>

                      <p className="text-sm text-espressoMuted leading-relaxed">
                        {cert.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-3 border-t border-rule flex items-center justify-between font-mono text-xs">
                      <span className="text-espressoMuted">
                        Issued: <strong className="text-espresso">{cert.date}</strong>
                      </span>
                      <span className="text-rust uppercase tracking-wider">
                        Verify {cert.verifyUrl}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Bottom Spread Folio */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 06 OF 08 · CREDENTIALS &amp; HONORS</span>
              <button
                type="button"
                onClick={() => navigateToSpread(6)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <span>Turn to No. 06 — Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SPREAD 7 — GALLERY (No. 06 — Gallery: Photo spread with captions)
        ===================================================================== */}
        <section
          id="spread-gallery"
          aria-labelledby="heading-gallery"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col border-b-2 lg:border-b-0 lg:border-r border-espresso/20"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Spread Header */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-espresso">
                <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                  {portfolioData.gallery.spreadNumber}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.gallery.sectionKicker}
                </span>
              </div>
              <div className="h-[1px] bg-rule mt-[2px] mb-5" />
            </div>

            <div className="my-auto space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-espresso">
                <h2
                  id="heading-gallery"
                  className="font-serif text-4xl sm:text-5xl xl:text-6xl leading-none text-espresso"
                >
                  {portfolioData.gallery.headline}
                </h2>
                <p className="text-sm sm:text-base text-espressoMuted max-w-xl">
                  {portfolioData.gallery.subheadline}
                </p>
              </div>

              {/* Editorial Contact Sheet Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {portfolioData.gallery.items.map((photo) => (
                  <figure
                    key={photo.id}
                    className="border-2 border-espresso bg-paper p-4 shadow-editorial flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 mb-3 border-b border-rule font-mono text-[11px] uppercase tracking-widest">
                        <span className="text-rust font-medium">{photo.figure}</span>
                        <span className="text-espressoMuted">{photo.year}</span>
                      </div>

                      {/* Photo Plate Placeholder */}
                      <div
                        role="img"
                        aria-label={photo.alt}
                        className="h-52 border border-espresso/40 bg-sand/60 flex flex-col items-center justify-center p-4 text-center relative"
                      >
                        <div className="absolute inset-2 border border-dashed border-rule pointer-events-none" />
                        <Camera className="w-7 h-7 text-rust mb-2" />
                        <span className="px-2.5 py-1 bg-espresso text-paper font-mono text-[11px] uppercase tracking-wider">
                          {photo.placeholderLabel}
                        </span>
                        <span className="font-mono text-[10px] text-espressoMuted mt-2">
                          {photo.location}
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl text-espresso mt-3">
                        {photo.title}
                      </h3>
                    </div>

                    <figcaption className="mt-2 pt-2 border-t border-rule text-xs text-espressoMuted leading-relaxed">
                      {photo.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            {/* Bottom Spread Folio */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 07 OF 08 · PHOTOGRAPHIC ARCHIVE</span>
              <button
                type="button"
                onClick={() => navigateToSpread(7)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <span>Turn to No. 07 — Contact</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SPREAD 8 — CONTACT & COLOPHON (No. 07 — Contact)
        ===================================================================== */}
        <section
          id="spread-contact"
          aria-labelledby="heading-contact"
          className="w-full lg:w-screen lg:h-full shrink-0 lg:snap-start flex flex-col"
        >
          <div
            data-spread-body="true"
            className="spread-scroll flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-8 max-w-[1600px] w-full mx-auto flex flex-col justify-between"
          >
            {/* Spread Header */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b-2 border-espresso">
                <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                  {portfolioData.contact.spreadNumber}
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-olive">
                  {portfolioData.contact.sectionKicker}
                </span>
              </div>
              <div className="h-[1px] bg-rule mt-[2px] mb-6" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch my-auto">
              {/* Left 7 Columns: Direct Correspondence & Dispatch Channels */}
              <div className="lg:col-span-7 flex flex-col justify-between lg:border-r lg:border-rule lg:pr-10 space-y-6">
                <div className="space-y-4">
                  <span className="inline-block px-3 py-1 bg-rust text-paper font-mono text-xs uppercase tracking-widest">
                    Direct Dispatch · Tallahassee, FL
                  </span>
                  <h2
                    id="heading-contact"
                    className="font-serif text-5xl sm:text-6xl xl:text-7xl leading-[0.96] text-espresso"
                  >
                    {portfolioData.contact.headline}
                  </h2>
                  <p className="text-base sm:text-lg text-espressoMuted max-w-2xl leading-relaxed">
                    {portfolioData.contact.subheadline}
                  </p>
                </div>

                {/* 4 Contact Cards: Email, GitHub, LinkedIn [LINK], Resume [RESUME PDF] */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <a
                    href={`mailto:${portfolioData.contact.email}`}
                    className="group border-2 border-espresso bg-paper p-5 shadow-editorial hover:bg-espresso hover:text-paper transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-rust group-hover:text-sand">
                      <span>01 · Electronic Mail</span>
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="font-serif text-2xl sm:text-3xl mt-3 break-all">
                      {portfolioData.contact.email}
                    </div>
                    <div className="font-mono text-[11px] text-espressoMuted group-hover:text-sand/80 mt-2">
                      Click to compose direct message →
                    </div>
                  </a>

                  {/* GitHub */}
                  <a
                    href={portfolioData.contact.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group border-2 border-espresso bg-paper p-5 shadow-editorial hover:bg-espresso hover:text-paper transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-rust group-hover:text-sand">
                      <span>02 · Code Repository</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                    <div className="font-serif text-2xl sm:text-3xl mt-3">
                      {portfolioData.contact.githubLabel}
                    </div>
                    <div className="font-mono text-[11px] text-espressoMuted group-hover:text-sand/80 mt-2">
                      Open public repositories &amp; source →
                    </div>
                  </a>

                  {/* LinkedIn [LINK] */}
                  <a
                    href={
                      portfolioData.contact.linkedinUrl.startsWith("[")
                        ? "#spread-contact"
                        : portfolioData.contact.linkedinUrl
                    }
                    className="group border-2 border-espresso bg-paper p-5 shadow-editorial hover:bg-sand transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-rust">
                      <span>03 · Professional Network</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                    <div className="font-serif text-2xl sm:text-3xl text-espresso mt-3">
                      {portfolioData.contact.linkedinLabel}
                    </div>
                    <div className="font-mono text-[11px] text-espressoMuted mt-2">
                      Update linkedinUrl in src/content/portfolio.json
                    </div>
                  </a>

                  {/* Resume Download [RESUME PDF] */}
                  <a
                    href={
                      portfolioData.contact.resumeUrl.startsWith("[")
                        ? "/resume-placeholder.txt"
                        : portfolioData.contact.resumeUrl
                    }
                    download
                    className="group border-2 border-rust bg-rust text-paper p-5 shadow-editorial hover:bg-espresso hover:border-espresso transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-sand">
                      <span>04 · Curriculum Vitae</span>
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="font-serif text-2xl sm:text-3xl mt-3">
                      Download Resume {portfolioData.contact.resumeUrl}
                    </div>
                    <div className="font-mono text-[11px] text-sand/90 mt-2">
                      {portfolioData.contact.resumeNote}
                    </div>
                  </a>
                </div>
              </div>

              {/* Right 5 Columns: Publication Colophon & Back-to-Cover */}
              <aside className="lg:col-span-5 flex flex-col justify-between border-2 border-espresso bg-sand/50 p-6 shadow-editorial">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-espresso">
                    <span className="font-mono text-xs uppercase tracking-widest text-rust font-medium">
                      PUBLICATION COLOPHON
                    </span>
                    <span className="font-mono text-xs text-olive">
                      {portfolioData.meta.issueNumber}
                    </span>
                  </div>

                  <p className="font-serif italic text-2xl text-espresso">
                    “{portfolioData.cover.tagline}”
                  </p>

                  <dl className="space-y-3 text-xs pt-2">
                    <div className="border-b border-rule pb-2">
                      <dt className="font-mono uppercase text-espressoMuted">
                        Edition
                      </dt>
                      <dd className="font-medium text-espresso mt-0.5">
                        {portfolioData.contact.colophon.publication}
                      </dd>
                    </div>
                    <div className="border-b border-rule pb-2">
                      <dt className="font-mono uppercase text-espressoMuted">
                        Typography
                      </dt>
                      <dd className="font-medium text-espresso mt-0.5">
                        {portfolioData.contact.colophon.typesetting}
                      </dd>
                    </div>
                    <div className="border-b border-rule pb-2">
                      <dt className="font-mono uppercase text-espressoMuted">
                        Paper &amp; Ink Palette
                      </dt>
                      <dd className="font-medium text-espresso mt-0.5">
                        {portfolioData.contact.colophon.palette}
                      </dd>
                    </div>
                    <div className="border-b border-rule pb-2">
                      <dt className="font-mono uppercase text-espressoMuted">
                        Press Architecture
                      </dt>
                      <dd className="font-medium text-espresso mt-0.5">
                        {portfolioData.contact.colophon.architecture}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-6 mt-6 border-t border-espresso flex items-center justify-between">
                  <span className="font-mono text-xs text-espressoMuted">
                    © {new Date().getFullYear()} Adrian Williams
                  </span>
                  <button
                    type="button"
                    onClick={() => navigateToSpread(0)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-espresso text-paper hover:bg-rust transition-colors font-mono text-xs uppercase tracking-wider"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to Cover</span>
                  </button>
                </div>
              </aside>
            </div>

            {/* Bottom Spread Folio */}
            <div className="pt-4 mt-6 border-t border-espresso flex items-center justify-between font-mono text-xs text-espressoMuted">
              <span>SPREAD 08 OF 08 · END OF ISSUE 001</span>
              <button
                type="button"
                onClick={() => navigateToSpread(0)}
                className="inline-flex items-center gap-2 text-rust hover:text-espresso font-medium uppercase tracking-widest"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Front Cover</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* BOTTOM DESKTOP PROGRESS BAR & KEYBOARD HINT */}
      <footer
        aria-label="Reading Progress and Navigation Hints"
        className="hidden lg:block shrink-0 border-t border-espresso/80 bg-paper z-30"
      >
        {/* Thin Editorial Progress Bar */}
        <div className="w-full h-1 bg-sand overflow-hidden">
          <div
            className="h-full bg-rust transition-all duration-300 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div className="max-w-[1600px] mx-auto px-10 h-9 flex items-center justify-between font-mono text-[11px] text-espressoMuted">
          <div className="flex items-center gap-3">
            <span className="text-rust font-medium">
              {SPREAD_LIST[activeSpread].label}
            </span>
            <span>·</span>
            <span>
              Progress: {Math.round(progressPercentage)}% ({activeSpread + 1} of{" "}
              {SPREAD_LIST.length} Spreads)
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span>Tip: Scroll wheel, trackpad swipe, or press ← / → arrow keys to flip spreads</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
