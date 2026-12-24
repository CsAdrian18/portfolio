"use client";

import React, { useEffect } from "react";

interface RoomExperienceShellProps {
  companySlug?: string;
}

declare global {
  interface Window {
    __ROOM_THREE__?: {
      THREE: unknown;
      GLTFLoader: unknown;
      DRACOLoader: unknown;
    };
  }
}

export default function RoomExperienceShell({
  companySlug = "",
}: RoomExperienceShellProps) {
  useEffect(() => {
    let cancelled = false;
    let injectedScript: HTMLScriptElement | null = null;

    (async () => {
      try {
        const [THREE, gltfMod, dracoMod] = await Promise.all([
          import("three"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/loaders/DRACOLoader.js"),
        ]);
        if (cancelled) return;

        window.__ROOM_THREE__ = {
          THREE,
          GLTFLoader: gltfMod.GLTFLoader,
          DRACOLoader: dracoMod.DRACOLoader,
        };

        const existing = document.querySelector(
          'script[data-adrian-room-js="1"]'
        );
        if (existing) existing.remove();

        const script = document.createElement("script");
        script.type = "module";
        script.src = `/room/room.js?v=8.36`;
        script.dataset.adrianRoomJs = "1";
        document.body.appendChild(script);
        injectedScript = script;
      } catch (err) {
        console.error("[RoomExperienceShell] Failed to load Three.js:", err);
      }
    })();

    return () => {
      cancelled = true;
      if (injectedScript) injectedScript.remove();
    };
  }, [companySlug]);

  return (
    <>
      <link
        rel="preload"
        href="/room/poster.avif"
        as="image"
        type="image/avif"
        fetchPriority="high"
      />
      <div id="room-root" data-company-slug={companySlug}>
        {/* Loading State Poster (no blank screen) */}
        <div
          id="room-loader"
          role="status"
          aria-label="Loading Adrian's 3D studio room"
        >
          <picture id="room-poster-pic">
            <source type="image/avif" srcSet="/room/poster.avif" />
            <source type="image/webp" srcSet="/room/poster.webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/room/poster.jpg"
              alt="Adrian Williams' after-hours studio desk rendered in Blender"
            />
          </picture>
          <div className="loader-hud">
            <span className="loader-label">Entering studio...</span>
            <div className="loader-track">
              <div id="room-load-fill" />
            </div>
          </div>
        </div>

        {/* Desktop WebGL Canvas Mount */}
        <div id="room-canvas-wrap" />

        {/* Mobile Fallback Chair-View Still (Pannable sideways on narrow portrait phones) */}
        <div id="room-mobile-still" aria-hidden="true">
          <div id="room-mobile-stage">
            <picture>
              <source type="image/avif" srcSet="/room/projA.avif" />
              <source type="image/webp" srcSet="/room/projA.webp" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/room/projA.jpg" alt="" />
            </picture>
            <picture className="still-off">
              <source type="image/avif" srcSet="/room/projA_off.avif" />
              <source type="image/webp" srcSet="/room/projA_off.webp" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/room/projA_off.jpg" alt="" />
            </picture>
          </div>
        </div>
        <div id="mobile-sticky-note" aria-hidden="true" />
        <div id="room-vignette" aria-hidden="true" />

        {/* Top-Left Controls & "Back to room" */}
        <header id="room-topbar">
          <div className="room-wordmark">
            Adrian Williams <span>After 5</span>
          </div>
          <button
            id="btn-back-room"
            type="button"
            className="room-btn room-btn-amber"
          >
            ← Back to room
          </button>
          <a id="btn-open-full" href="/#projects" className="room-btn">
            Skip to portfolio ↗
          </a>
        </header>

        {/* Accessible Keyboard-Focusable & Mobile-Tappable Room Object Hotspots */}
        <nav
          id="room-hotspots"
          aria-label="Interactive objects in Adrian's studio room"
        />

        {/* Live Desktop Portfolio Iframe Fitted to the 4 Projected Monitor Corners */}
        <div id="monitor-screen-frame">
          <div className="screen-sheen" aria-hidden="true" />
        </div>

        {/* Taped Paper Index Card ("In a hurry?") */}
        <aside
          id="recruiter-panel"
          aria-label="In a hurry? Quick overview"
        >
          <span className="index-card-tape" aria-hidden="true" />

          {/* Folded small paper tab shown when minimized */}
          <button
            id="recruiter-expand"
            type="button"
            className="index-card-tab"
            aria-expanded="false"
          >
            In a hurry?
          </button>

          {/* Expanded ruled paper index card */}
          <div className="index-card-full">
            <div className="index-card-head">
              <h2 className="index-card-heading">In a hurry?</h2>
              <button
                id="recruiter-toggle"
                type="button"
                aria-expanded="true"
                className="index-card-minimize"
              >
                Minimize
              </button>
            </div>

            <p className="index-card-copy">
              I do IT, cloud and security work in local government, and I build
              things after hours.
            </p>

            <div className="index-card-actions">
              <a
                id="recruiter-resume"
                href="/resume/Adrian_Williams_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="index-card-resume-btn"
              >
                Résumé
              </a>
              <a
                id="recruiter-email"
                href="mailto:csadrian30@gmail.com"
                className="index-card-text-link"
              >
                Email me
              </a>
              <a
                id="recruiter-all-projects"
                href="/#projects"
                className="index-card-text-link"
              >
                See all projects
              </a>
            </div>

            <div className="index-card-list" role="list" aria-label="Featured projects">
              <button
                type="button"
                role="listitem"
                className="index-card-proj"
                data-room-project="sentinel-id"
              >
                <strong>Sentinel ID:</strong> read-only Entra ID security audit tool
              </button>
              <button
                type="button"
                role="listitem"
                className="index-card-proj"
                data-room-project="majorhub"
              >
                <strong>MajorHub:</strong> iOS major and college comparison app
              </button>
              <button
                type="button"
                role="listitem"
                className="index-card-proj"
                data-room-project="tolu"
              >
                <strong>Tolu:</strong> local voice assistant on a Raspberry Pi 4
              </button>
            </div>

            <ul className="index-card-certs" aria-label="Certifications">
              <li>ISC2 Certified in Cybersecurity (CC)</li>
              <li>CJIS Security &amp; Privacy Training</li>
              <li>Anthropic Claude Academy: AI Fluency, Claude 101</li>
            </ul>
          </div>
        </aside>

        {/* Bottom Prompt & Secrets Counter */}
        <div id="room-hint">Click the monitor to enter, or explore the desk</div>
        <div id="secrets-counter" aria-live="polite">
          <strong>0 / 8</strong> things found
        </div>

        <div id="room-tooltip" aria-hidden="true" />
        <div id="room-toast" role="status" aria-live="polite" />
      </div>
    </>
  );
}
