"use client";

import React, { useEffect } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

interface RoomExperienceShellProps {
  companySlug?: string;
}

declare global {
  interface Window {
    __ROOM_THREE__?: {
      THREE: typeof THREE;
      GLTFLoader: typeof GLTFLoader;
      DRACOLoader: typeof DRACOLoader;
    };
  }
}

export default function RoomExperienceShell({
  companySlug = "",
}: RoomExperienceShellProps) {
  useEffect(() => {
    window.__ROOM_THREE__ = { THREE, GLTFLoader, DRACOLoader };

    const existing = document.querySelector('script[data-adrian-room-js="1"]');
    if (existing) existing.remove();

    const script = document.createElement("script");
    script.type = "module";
    script.src = `/room/room.js?v=8.10`;
    script.dataset.adrianRoomJs = "1";
    document.body.appendChild(script);

    return () => {
      script.remove();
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
            <span className="loader-label">Entering studio…</span>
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
            Open full site ↗
          </a>
        </header>

        {/* Accessible Keyboard-Focusable & Mobile-Tappable Room Object Hotspots */}
        <nav
          id="room-hotspots"
          aria-label="Interactive objects in Adrian's studio room"
        />

        {/* Live Portfolio Iframe Fitted to the 4 Projected Monitor Corners */}
        <div id="monitor-screen-frame">
          <div className="screen-sheen" aria-hidden="true" />
        </div>

        {/* Always-Visible Corner Recruiter Panel ("In a hurry?") */}
        <aside
          id="recruiter-panel"
          aria-label="In a hurry? Recruiter quick access"
        >
          <div className="recruiter-head">
            <div className="recruiter-kicker">
              <span className="recruiter-dot" aria-hidden="true" />
              In a hurry?
            </div>
            <button id="recruiter-toggle" type="button" aria-expanded="true">
              Minimize
            </button>
          </div>
          <div className="recruiter-body">
            <p className="recruiter-summary">
              IT, cloud &amp; cybersecurity in local government.
              <br />
              Building iOS apps, offline local AI hardware &amp; security tools
              after hours.
            </p>
            <div className="recruiter-actions">
              <a
                id="recruiter-resume"
                href="/resume/Adrian_Williams_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="recruiter-action is-primary"
              >
                Résumé (PDF)
              </a>
              <a
                id="recruiter-email"
                href="/?lit=1#contact"
                className="recruiter-action"
              >
                Email / Contact
              </a>
            </div>
            <p className="recruiter-subhead">Top 3 projects</p>
            <div className="recruiter-projects">
              <button
                type="button"
                className="recruiter-proj"
                data-room-project="majorhub"
              >
                <strong>MajorHub</strong>
                <span>iOS college &amp; major outcomes</span>
              </button>
              <button
                type="button"
                className="recruiter-proj"
                data-room-project="sentinel-id"
              >
                <strong>Sentinel ID</strong>
                <span>Entra ID security posture auditor</span>
              </button>
              <button
                type="button"
                className="recruiter-proj"
                data-room-project="tolu"
              >
                <strong>Tolu</strong>
                <span>Offline Raspberry Pi + ZimaBoard AI</span>
              </button>
            </div>
            <p className="recruiter-subhead">Certifications</p>
            <ul className="recruiter-certs">
              <li>
                <strong>ISC2 Certified in Cybersecurity (CC)</strong>, Jun 2026
              </li>
              <li>
                <strong>CJIS Security &amp; Privacy Training</strong>, Oct 2026
                (valid through Oct 2027)
              </li>
              <li>
                <strong>
                  Anthropic Claude Academy: AI Fluency, Claude 101
                </strong>
                , Nov 2026
              </li>
            </ul>
            <a
              href="/#projects"
              className="room-btn recruiter-skip"
              style={{ justifyContent: "center" }}
            >
              Skip to portfolio →
            </a>
          </div>
        </aside>

        {/* "Currently brewing" Mug / About Note */}
        <div
          id="mug-note-card"
          role="dialog"
          aria-label="Currently brewing and credentials note"
        >
          <button id="mug-note-close" type="button" aria-label="Close note">
            ✕
          </button>
          <div className="mug-kicker">Desk Mug · About &amp; Credentials</div>
          <h3>Currently brewing ☕</h3>
          <p>
            Late-night Ethiopian pour-over — fueling Entra ID lab checks, Tolu
            custom wake-word training, and Built After 5.
          </p>
          <div className="mug-certs-wrap">
            <div className="mug-certs-label">Certifications</div>
            <ul className="mug-certs">
              <li>
                <strong>ISC2 Certified in Cybersecurity (CC)</strong>, Jun 2026
              </li>
              <li>
                <strong>CJIS Security &amp; Privacy Training</strong>, Oct 2026
                (valid through Oct 2027)
              </li>
              <li>
                <strong>
                  Anthropic Claude Academy: AI Fluency, Claude 101
                </strong>
                , Nov 2026
              </li>
            </ul>
          </div>
          <button id="mug-note-contact" type="button">
            Say hello →
          </button>
        </div>

        {/* Bottom Prompt & Secrets Counter (credit kept in README.md and room.js/build_room.py header comments) */}
        <div id="room-hint">Click the monitor to enter — or explore the desk</div>
        <div id="secrets-counter" aria-live="polite">
          <strong>0 / 8</strong> things found
        </div>

        <div id="room-tooltip" aria-hidden="true" />
        <div id="room-toast" role="status" aria-live="polite" />
      </div>
    </>
  );
}
