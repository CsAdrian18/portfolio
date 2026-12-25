"use client";

import React, { useCallback, useEffect, useState } from "react";
import "../../public/room/room.css";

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
    __roomReady?: boolean;
  }
}

/**
 * Runs synchronously on `/` before 3D assets load so legacy `/#projects`,
 * `/#contact`, `/#about`, `/#sentinel-id`, etc. forward immediately to `/desktop#...`.
 */
const LEGACY_ROOT_HASH_REDIRECT_SCRIPT = `
(function(){
  try {
    var p = window.location.pathname || "/";
    if (p === "/" || p === "/index.html") {
      var h = window.location.hash || "";
      var s = window.location.search || "";
      var hasEmbedded = /[?&]embedded=1(?:&|$)/.test(s);
      if (h.length > 1 || hasEmbedded) {
        window.location.replace("/desktop" + s + h);
      }
    }
  } catch (e) {}
})();
`;

function activateDomStaticFallback() {
  const root = document.getElementById("room-root");
  const loader = document.getElementById("room-loader");
  const hint = document.getElementById("room-hint");
  if (root) {
    root.classList.add("is-static-fallback", "is-ready");
  }
  if (loader) {
    loader.classList.add("is-ready");
  }
  if (hint) {
    hint.textContent = "Explore the portfolio from the card or links above";
  }
}

export default function RoomExperienceShell({
  companySlug = "",
}: RoomExperienceShellProps) {
  const [cardCollapsed, setCardCollapsed] = useState(false);

    const handleMinimizeCard = useCallback(() => {
    setCardCollapsed(true);
    const panel = document.getElementById("recruiter-panel");
    if (panel) {
      panel.classList.remove("force-open", "mobile-open");
      panel.classList.add("is-collapsed");
    }
  }, []);

  const handleExpandCard = useCallback(() => {
    setCardCollapsed(false);
    const panel = document.getElementById("recruiter-panel");
    const root = document.getElementById("room-root");
    if (panel) {
      panel.classList.remove("is-collapsed");
      panel.classList.add("mobile-open");
      if (root?.classList.contains("is-zoomed")) {
        panel.classList.add("force-open");
      }
    }
  }, []);

  useEffect(() => {
    // Forward legacy `/#projects`, `/#contact`, etc. on `/` to `/desktop#...` (both on mount and hashchange)
    const forwardLegacyRootHash = (): boolean => {
      const p = window.location.pathname || "/";
      if (p !== "/" && p !== "/index.html") return false;
      const h = window.location.hash || "";
      const s = window.location.search || "";
      const params = new URLSearchParams(s);
      if (h.length > 1 || params.get("embedded") === "1") {
        window.location.replace(`/desktop${s}${h}`);
        return true;
      }
      return false;
    };

    if (forwardLegacyRootHash()) return;

    const onHashChange = () => {
      forwardLegacyRootHash();
    };
    window.addEventListener("hashchange", onHashChange);

    let cancelled = false;
    let injectedScript: HTMLScriptElement | null = null;

    const params = new URLSearchParams(window.location.search);
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const navConn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const saveData = Boolean(navConn && navConn.saveData);
    const isMobileMode =
      params.get("mobile") === "1" ||
      (params.get("desktop") !== "1" &&
        (window.innerWidth < 768 ||
          (isCoarse &&
            Math.min(window.innerWidth, window.innerHeight) < 620) ||
          saveData));
    const forceNoWebGL =
      params.get("webgl") === "0" || !window.WebGLRenderingContext;

    // Safety timer: if 3D hasn't marked itself ready within 9s on slow/broken connections, reveal the room still cleanly
    const fallbackTimer = window.setTimeout(() => {
      const root = document.getElementById("room-root");
      if (root && !root.classList.contains("is-ready")) {
        activateDomStaticFallback();
      }
    }, 9000);

    const injectRoomScript = () => {
      const existing = document.querySelector(
        'script[data-adrian-room-js="1"]'
      );
      if (existing) existing.remove();

      const script = document.createElement("script");
      script.type = "module";
      script.src = `/room/room.js?v=8.42`;
      script.dataset.adrianRoomJs = "1";
      script.onerror = () => {
        activateDomStaticFallback();
      };
      document.body.appendChild(script);
      injectedScript = script;
    };

    (async () => {
      // Skip downloading ~650 KB Three.js bundle on mobile phones or when WebGL is disabled
      if (isMobileMode || forceNoWebGL) {
        if (!isMobileMode && forceNoWebGL) {
          activateDomStaticFallback();
        }
        injectRoomScript();
        return;
      }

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

        injectRoomScript();
      } catch (err) {
        console.error("[RoomExperienceShell] Failed to load Three.js:", err);
        if (!cancelled) {
          activateDomStaticFallback();
          injectRoomScript();
        }
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("hashchange", onHashChange);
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
        media="(min-width: 768px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        href="/room/projA-mobile.avif"
        as="image"
        type="image/avif"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      {!companySlug && (
        <script
          dangerouslySetInnerHTML={{ __html: LEGACY_ROOT_HASH_REDIRECT_SCRIPT }}
        />
      )}
      <div id="room-root" data-company-slug={companySlug}>
        {/* Loading State & Static Fallback Poster (desktop >= 768px; mobile uses #room-mobile-still directly) */}
        <div
          id="room-loader"
          role="status"
          aria-label="Adrian's studio room"
        >
          <picture id="room-poster-pic">
            <source
              type="image/avif"
              media="(min-width: 768px)"
              srcSet="/room/poster.avif"
            />
            <source
              type="image/webp"
              media="(min-width: 768px)"
              srcSet="/room/poster.webp"
            />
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
              <source
                type="image/avif"
                media="(max-width: 767px)"
                srcSet="/room/projA-mobile.avif"
              />
              <source
                type="image/webp"
                media="(max-width: 767px)"
                srcSet="/room/projA-mobile.webp"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                fetchPriority="high"
                decoding="async"
                alt=""
              />
            </picture>
            <picture className="still-off">
              {/* Populated lazily on first lamp toggle so initial mobile 4G load skips 82 KB */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                id="room-mobile-off-img"
                src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                alt=""
              />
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
          <a id="btn-open-full" href="/desktop#projects" className="room-btn">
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
        <aside id="recruiter-panel" aria-label="In a hurry? Quick overview">
          <span className="index-card-tape" aria-hidden="true" />

          {/* Folded small paper tab shown when minimized */}
          <button
            id="recruiter-expand"
            type="button"
            onClick={handleExpandCard}
            className="index-card-tab"
            aria-expanded={!cardCollapsed}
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
                onClick={handleMinimizeCard}
                aria-expanded={!cardCollapsed}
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
                href="/desktop#projects"
                className="index-card-text-link"
              >
                See all projects
              </a>
            </div>

            <div
              className="index-card-list"
              role="list"
              aria-label="Featured projects"
            >
              <a
                href="/desktop#sentinel-id"
                role="listitem"
                className="index-card-proj"
                data-room-project="sentinel-id"
              >
                <strong>Sentinel ID:</strong> read-only Entra ID security audit
                tool
              </a>
              <a
                href="/desktop#majorhub"
                role="listitem"
                className="index-card-proj"
                data-room-project="majorhub"
              >
                <strong>MajorHub:</strong> iOS major and college comparison app
              </a>
              <a
                href="/desktop#tolu"
                role="listitem"
                className="index-card-proj"
                data-room-project="tolu"
              >
                <strong>Tolu:</strong> local voice assistant on a Raspberry Pi 4
              </a>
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
