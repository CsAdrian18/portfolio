import React from "react";
import Link from "next/link";

/**
 * Custom 404 page (statically exported to /404.html):
 * The painted desk with the lamp off + a physical yellow sticky note:
 * "Nothing here. The lamp's off." + "Back to the desk".
 */
export default function NotFound() {
  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#05080F] text-cream select-none flex items-center justify-center p-5">
      {/* Full-bleed dark desk scene with the lamp turned off */}
      <picture
        aria-hidden="true"
        style={{ filter: "brightness(0.46) contrast(1.04)" }}
        className="pointer-events-none fixed inset-0 w-full h-full"
      >
        <source
          type="image/avif"
          srcSet="/scene/desk-night-off-1600.avif 1600w, /scene/desk-night-off-2600.avif 2600w"
          sizes="100vw"
        />
        <source
          type="image/webp"
          srcSet="/scene/desk-night-off-1600.webp 1600w, /scene/desk-night-off-2600.webp 2600w"
          sizes="100vw"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/scene/desk-night-off.png"
          alt=""
          className="w-full h-full object-cover block"
        />
      </picture>

      {/* Soft dark room vignette */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(5,8,15,0.2) 0%, rgba(5,8,15,0.72) 100%)",
        }}
        className="pointer-events-none fixed inset-0"
      />

      {/* Minimal top-left wordmark */}
      <header className="fixed top-0 inset-x-0 z-20 h-12 px-4 sm:px-6 flex items-center justify-between">
        <Link
          href="/"
          className="font-serif text-lg sm:text-2xl text-cream/85 hover:text-amber transition-colors"
        >
          Adrian Williams
        </Link>
      </header>

      {/* Physical yellow sticky note placed on the dark desk */}
      <main className="relative z-10 max-w-sm w-full">
        <div
          style={{ transform: "rotate(-1.6deg)" }}
          className="relative rounded-md bg-[#F3E289] text-[#1D1B16] p-6 sm:p-7 pt-8 shadow-[0_26px_60px_rgba(0,0,0,0.78),0_4px_12px_rgba(0,0,0,0.45)] border border-[#DFCC6A]"
        >
          {/* Top sticky adhesive strip */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-3.5 bg-[#E6D26E]/80 rounded-t-md"
          />

          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6B5F35] mb-2">
            404
          </p>

          <h1 className="font-hand text-3xl sm:text-4xl text-[#1D1B16] leading-snug mb-5">
            Nothing here. The lamp&apos;s off.
          </h1>

          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-md bg-[#1D1B16] hover:bg-[#2C2922] text-[#F3E289] text-xs sm:text-sm font-semibold transition-colors shadow-sm"
          >
            Back to the desk
          </Link>
        </div>
      </main>
    </div>
  );
}
