/**
 * Portfolio v8.3: "Adrian's Room" (/room)
 * Real Blender Cycles two-viewpoint camera projection + 48-frame native push-in film
 * + live 3D atmosphere layers + embedded Next.js portfolio screen.
 *
 * Technique inspired by kayzee-xp by Kshitiz "Kayzee" Mittal (https://github.com/lefotugrapher/kayzee-xp).
 * All geometry, renders, shaders, interactions, and copy written from scratch for Adrian Williams.
 */

const ROOM_CONFIG = {
  resumeUrl: "/resume/Adrian_Williams_Resume.pdf",
  contactEmail: "csadrian30@gmail.com",
  ba5Url: "https://builtafter5studio.com",
  storageKeyFound: "adrian_room_v8_found",
};

// Ordered left -> right across the room for natural keyboard Tab order
const DISCOVERABLE_ITEMS = [
  {
    key: "hoodie",
    label: "BA5 Hoodie, Built After 5 (builtafter5studio.com)",
    shortLabel: "BA5 Hoodie · Built After 5",
    mobilePos: { left: 10, top: 73, width: 17, height: 24 },
  },
  {
    key: "lamp",
    label: "Desk Lamp Pull Chain, Toggle lamp on or off",
    shortLabel: "Desk Lamp · Toggle light",
    mobilePos: { left: 12, top: 24, width: 16, height: 38 },
  },
  {
    key: "zimaboard",
    label: "ZimaBoard Homelab Server, Open Homelab window",
    shortLabel: "ZimaBoard · Homelab",
    mobilePos: { left: 16, top: 56, width: 12, height: 10 },
  },
  {
    key: "notebook",
    label: "Weekly Planner & Notebook, Open Notes window",
    shortLabel: "Notebook · Notes",
    mobilePos: { left: 20, top: 64, width: 13, height: 8 },
  },
  {
    key: "monitor",
    label: "Ultrawide Monitor, Push in to desktop",
    shortLabel: "Ultrawide Monitor · Open desktop",
    mobilePos: { left: 32, top: 29, width: 36, height: 27 },
  },
  {
    key: "cyberdeck",
    label: "Raspberry Pi Cyberdeck, Tolu local voice AI",
    shortLabel: "Cyberdeck · Tolu local AI",
    mobilePos: { left: 69, top: 57, width: 10, height: 12 },
  },
  {
    key: "globe",
    label: "Desk Globe, Places I've lived and traveled",
    shortLabel: "Globe · Places & travel",
    mobilePos: { left: 75, top: 39, width: 14, height: 25 },
  },
  {
    key: "mug",
    label: "About me",
    shortLabel: "About me",
    mobilePos: { left: 81, top: 60, width: 7, height: 10 },
  },
];

const TOTAL_SECRETS = DISCOVERABLE_ITEMS.length; // 8 things to find

async function initRoom() {
  const root = document.getElementById("room-root");
  if (!root || root.dataset.initialized === "1") return;
  root.dataset.initialized = "1";

  const params = new URLSearchParams(window.location.search);
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const isMobile =
    params.get("mobile") === "1" ||
    (params.get("desktop") !== "1" &&
      (window.innerWidth < 768 || (isCoarse && Math.min(window.innerWidth, window.innerHeight) < 620) || saveData));

  if (isMobile) {
    root.classList.add("is-mobile");
  }

  // DOM references
  const loaderEl = document.getElementById("room-loader");
  const loadFillEl = document.getElementById("room-load-fill");
  const hotspotsEl = document.getElementById("room-hotspots");
  const tooltipEl = document.getElementById("room-tooltip");
  const toastEl = document.getElementById("room-toast");
  const hintEl = document.getElementById("room-hint");
  const counterEl = document.getElementById("secrets-counter");
  const screenFrameEl = document.getElementById("monitor-screen-frame");
  const btnBackEl = document.getElementById("btn-back-room");
  const btnFullEl = document.getElementById("btn-open-full");
  const recruiterPanelEl = document.getElementById("recruiter-panel");
  const recruiterToggleEl = document.getElementById("recruiter-toggle");
  const recruiterExpandEl = document.getElementById("recruiter-expand");
  const btnEmailEl = document.getElementById("recruiter-email");
  const btnResumeEl = document.getElementById("recruiter-resume");
  const mobileStickyEl = document.getElementById("mobile-sticky-note");

  // Toast helper
  let toastTimer = 0;
  function showToast(msg, duration = 3600) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-on");
    }, duration);
  }

  // Secrets counter ("3 / 8 things found")
  const foundSet = new Set();
  try {
    const raw = JSON.parse(window.localStorage.getItem(ROOM_CONFIG.storageKeyFound) || "[]");
    if (Array.isArray(raw)) {
      for (const k of raw) {
        if (DISCOVERABLE_ITEMS.some((d) => d.key === k)) foundSet.add(k);
      }
    }
  } catch (_) {}

  function renderSecretsCounter() {
    if (!counterEl) return;
    counterEl.innerHTML = `<strong>${foundSet.size} / ${TOTAL_SECRETS}</strong> things found`;
  }
  renderSecretsCounter();

  function markFound(key) {
    if (!DISCOVERABLE_ITEMS.some((d) => d.key === key)) return;
    const isNew = !foundSet.has(key);
    if (isNew) {
      foundSet.add(key);
      try {
        window.localStorage.setItem(ROOM_CONFIG.storageKeyFound, JSON.stringify([...foundSet]));
      } catch (_) {}
      renderSecretsCounter();
      if (foundSet.size === TOTAL_SECRETS) {
        window.setTimeout(() => {
          showToast("8 / 8 things found. You explored the entire studio.", 4200);
        }, 2200);
      }
    }
  }

  // Subtle pull-chain switch click sound (Web Audio synthesized, zero external audio assets)
  let audioCtx = null;
  function playSwitchClick(turningOn) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(turningOn ? 1750 : 1320, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(turningOn ? 920 : 680, audioCtx.currentTime + 0.038);
      gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.042);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.045);
    } catch (_) {}
  }

  // Wire Recruiter Panel ("In a hurry?") controls
  if (btnResumeEl) {
    btnResumeEl.setAttribute("href", ROOM_CONFIG.resumeUrl);
    btnResumeEl.setAttribute("target", "_blank");
    btnResumeEl.setAttribute("rel", "noopener noreferrer");
    btnResumeEl.removeAttribute("download");
  }
  if (btnEmailEl) {
    if (ROOM_CONFIG.contactEmail) {
      btnEmailEl.setAttribute("href", `mailto:${ROOM_CONFIG.contactEmail}`);
    } else {
      btnEmailEl.setAttribute("href", "/desktop#contact");
      btnEmailEl.addEventListener("click", (e) => {
        if (!isMobile && !isStaticFallback) {
          e.preventDefault();
          openPortfolioSection("contact", null, true);
        }
      });
    }
  }

  function syncIndexCardAria() {
    if (!recruiterPanelEl) return;
    const isZoomed = root.classList.contains("is-zoomed");
    const narrowViewport = window.innerWidth < 768;
    const isExpanded = isZoomed
      ? recruiterPanelEl.classList.contains("force-open")
      : narrowViewport
      ? recruiterPanelEl.classList.contains("mobile-open") &&
        !recruiterPanelEl.classList.contains("is-collapsed")
      : !recruiterPanelEl.classList.contains("is-collapsed");
    if (recruiterToggleEl) {
      recruiterToggleEl.setAttribute("aria-expanded", String(isExpanded));
    }
    if (recruiterExpandEl) {
      recruiterExpandEl.setAttribute("aria-expanded", String(isExpanded));
    }
  }

  if (recruiterPanelEl) {
    // On mobile phones, CSS already starts folded so there is zero layout shift
    if (isMobile) {
      recruiterPanelEl.classList.add("is-collapsed");
      recruiterPanelEl.classList.remove("mobile-open");
    }
    syncIndexCardAria();

    if (recruiterToggleEl) {
      recruiterToggleEl.addEventListener("click", (e) => {
        e.stopPropagation();
        const isZoomed = root.classList.contains("is-zoomed");
        recruiterPanelEl.classList.remove("mobile-open");
        if (isZoomed) {
          recruiterPanelEl.classList.remove("force-open");
          recruiterPanelEl.classList.add("is-collapsed");
        } else {
          recruiterPanelEl.classList.add("is-collapsed");
        }
        syncIndexCardAria();
      });
    }

    if (recruiterExpandEl) {
      recruiterExpandEl.addEventListener("click", (e) => {
        e.stopPropagation();
        const isZoomed = root.classList.contains("is-zoomed");
        recruiterPanelEl.classList.remove("is-collapsed");
        recruiterPanelEl.classList.add("mobile-open");
        if (isZoomed) {
          recruiterPanelEl.classList.add("force-open");
        }
        syncIndexCardAria();
      });
    }
  }

  let isStaticFallback = root.classList.contains("is-static-fallback");
  let webglReady = false;

  document.querySelectorAll("[data-room-project]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const projId = btn.getAttribute("data-room-project");
      if (isMobile || isStaticFallback || !webglReady) {
        if (btn.tagName !== "A") {
          window.location.href = projId
            ? `/desktop#${projId}`
            : "/desktop#projects";
        }
        return;
      }
      e.preventDefault();
      openPortfolioSection("projects", projId, true);
    });
  });

  // Resolve /room/hi/<company> personal greeting from companies.json
  const pathMatch = window.location.pathname.match(/\/(?:room\/)?hi\/([a-z0-9_-]+)/i);
  const rawSlug = (
    root.dataset.companySlug ||
    (pathMatch && pathMatch[1]) ||
    params.get("hi") ||
    ""
  )
    .trim()
    .toLowerCase();

  let companyGreeting = null;
  if (rawSlug) {
    try {
      const companies = await fetch("/room/companies.json").then((r) => (r.ok ? r.json() : {}));
      if (companies[rawSlug]) {
        companyGreeting = companies[rawSlug];
      } else {
        const pretty = rawSlug
          .split(/[-_]+/)
          .filter(Boolean)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        companyGreeting = {
          name: pretty,
          greeting: `Hi, ${pretty} 👋`,
          section: "projects",
        };
      }
    } catch (_) {
      const pretty = rawSlug.charAt(0).toUpperCase() + rawSlug.slice(1);
      companyGreeting = { name: pretty, greeting: `Hi, ${pretty} 👋`, section: "projects" };
    }
  }

  if (companyGreeting) {
    if (hintEl) {
      hintEl.textContent = `${companyGreeting.greeting}. ${
        isMobile ? "Tap" : "Click"
      } the monitor to explore my portfolio`;
    }
    if (mobileStickyEl) {
      mobileStickyEl.textContent = companyGreeting.greeting;
      mobileStickyEl.classList.add("has-greeting");
    }
  } else if (hintEl && isMobile) {
    hintEl.textContent = "Drag sideways to look around, or tap an item";
  }

  // Create the 8 accessible keyboard-focusable hotspot <button> elements
  const hotspotButtons = new Map();
  if (hotspotsEl) {
    hotspotsEl.innerHTML = "";
    for (const item of DISCOVERABLE_ITEMS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isMobile ? "room-hotspot" : "room-hotspot is-unplaced";
      btn.dataset.hotKey = item.key;
      btn.setAttribute("aria-label", item.label);
      if (item.key === "lamp") {
        btn.setAttribute("aria-pressed", "true");
      }

      const badge = document.createElement("span");
      badge.className = "hs-badge";
      badge.textContent = item.shortLabel;

      const dot = document.createElement("span");
      dot.className = "hs-dot";
      dot.setAttribute("aria-hidden", "true");

      btn.append(dot, badge);

      if (isMobile) {
        Object.assign(btn.style, {
          left: "0px",
          top: "0px",
          transform: `translate3d(${Math.round((item.mobilePos.left / 100) * window.innerWidth)}px, ${Math.round((item.mobilePos.top / 100) * window.innerHeight)}px, 0)`,
          width: `${Math.max(44, Math.round((item.mobilePos.width / 100) * window.innerWidth))}px`,
          height: `${Math.max(44, Math.round((item.mobilePos.height / 100) * window.innerHeight))}px`,
        });
      }

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerObjectAction(item.key);
      });

      hotspotsEl.appendChild(btn);
      hotspotButtons.set(item.key, btn);
    }
  }

  // Shared object action dispatcher (used by both 3D WebGL raycasting AND accessible hotspot buttons)
  let toggleLampFn = () => {};
  let openPortfolioSection = (_section, _project, _fast) => {};

  function triggerObjectAction(key) {
    markFound(key);

    if (key === "lamp") {
      toggleLampFn();
      return;
    }

    if (isMobile || isStaticFallback) {
      const mobileHashMap = {
        monitor: "/desktop#projects",
        globe: "/desktop#travel",
        zimaboard: "/desktop#homelab",
        cyberdeck: "/desktop#tolu",
        hoodie: "/desktop#ba5",
        notebook: "/desktop#notes",
        mug: "/desktop#about",
      };
      window.location.href = mobileHashMap[key] || "/desktop#projects";
      return;
    }

    switch (key) {
      case "monitor":
        openPortfolioSection(
          companyGreeting?.section || "projects",
          companyGreeting?.project || null,
          false
        );
        break;
      case "globe":
        openPortfolioSection("travel", null, false);
        break;
      case "zimaboard":
        openPortfolioSection("homelab", null, false);
        break;
      case "cyberdeck":
        showToast(
          "Tolu on Raspberry Pi 4: stock wake word works today; custom 'hey Tolu' wake word never triggered reliably.",
          4200
        );
        openPortfolioSection("tolu", "tolu", false);
        break;
      case "hoodie":
        showToast("Built After 5, Drop 01 planned for 2027 (builtafter5studio.com)", 3200);
        openPortfolioSection("ba5", null, false);
        break;
      case "notebook":
        openPortfolioSection("notes", null, false);
        break;
      case "mug":
        openPortfolioSection("about", null, false);
        break;
      default:
        openPortfolioSection("projects", null, false);
    }
  }

  // =========================================================================
  // MOBILE FALLBACK MODE (Chair-view still + tappable hotspots + lamp toggle + gentle tilt)
  // =========================================================================
  if (isMobile) {
    // Exact mathematical CamA (fov=74 deg, 1:1 square projA) 3D -> 2D image-UV projection
    // so every mobile hotspot dot & sticky note sits dead-center on its physical rendered object!
    let mobileMeta = null;
    try {
      mobileMeta = await fetch("/room/room.json").then((r) => (r.ok ? r.json() : null));
    } catch (_) {}

    const mobileStageEl = document.getElementById("room-mobile-stage");
    let panNorm = 0.5; // 0 = far left of desk, 0.5 = centered monitor, 1 = far right of desk
    let tiltOffset = 0; // Gentle deviceorientation tilt (-0.06 .. +0.06)

    // Build CamA basis in Blender world coords (x right, y forward, z up)
    function projectBlenderToProjAUv(pt3) {
      if (!mobileMeta || !mobileMeta.camA) return null;
      const pos = mobileMeta.camA.pos;
      const fwd = mobileMeta.camA.fwd;
      const up = mobileMeta.camA.up;
      // right = fwd x up
      const rx = fwd[1] * up[2] - fwd[2] * up[1];
      const ry = fwd[2] * up[0] - fwd[0] * up[2];
      const rz = fwd[0] * up[1] - fwd[1] * up[0];
      const rl = Math.hypot(rx, ry, rz) || 1;
      const right = [rx / rl, ry / rl, rz / rl];
      const dx = pt3[0] - pos[0];
      const dy = pt3[1] - pos[1];
      const dz = pt3[2] - pos[2];
      const cz = dx * fwd[0] + dy * fwd[1] + dz * fwd[2];
      if (cz <= 0.05) return null;
      const cx = dx * right[0] + dy * right[1] + dz * right[2];
      const cy = dx * up[0] + dy * up[1] + dz * up[2];
      const halfTan = Math.tan((mobileMeta.camA.fov * Math.PI) / 360);
      const u = 0.5 + (cx / (cz * halfTan)) * 0.5;
      const v = 0.5 - (cy / (cz * halfTan)) * 0.5;
      return [u, v];
    }

    function layoutMobileStage() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Fit height while keeping at least 1.38x width on portrait phones so swiping sideways reveals full left & right desk
      const side = Math.max(vw, Math.round(vh * 0.96));
      const effPan = Math.max(0.04, Math.min(0.96, panNorm + tiltOffset));
      const leftOff = Math.round((vw - side) * effPan);
      const topOff = Math.round((vh - side) * 0.44);

      if (mobileStageEl) {
        Object.assign(mobileStageEl.style, {
          width: `${side}px`,
          height: `${side}px`,
          transform: `translate3d(${leftOff}px, ${topOff}px, 0)`,
        });
      }

      if (mobileMeta && mobileMeta.hot) {
        // Explicit visual target anchors inside each object so mobile dots sit dead-center on the visible prop
        const anchorOverrides = {
          lamp: [-0.71, 0.31, 1.24],
          hoodie: [-0.66, -0.22, 0.64],
          zimaboard: [-0.70, 0.34, 0.78],
          notebook: [-0.53, 0.15, 0.765],
          monitor: [0.0, 0.452, 1.105],
          cyberdeck: [0.54, 0.25, 0.815],
          globe: [0.78, 0.45, 0.98],
          mug: [0.79, 0.18, 0.805],
        };
        for (const item of DISCOVERABLE_ITEMS) {
          const btn = hotspotButtons.get(item.key);
          const hb = mobileMeta.hot[item.key];
          if (!btn || !hb) continue;
          const center3D = anchorOverrides[item.key] || [
            (hb[0][0] + hb[1][0]) * 0.5,
            (hb[0][1] + hb[1][1]) * 0.5,
            (hb[0][2] + hb[1][2]) * 0.5,
          ];
          const uv = projectBlenderToProjAUv(center3D);
          if (!uv) continue;
          const px = Math.round(leftOff + uv[0] * side);
          const py = Math.round(topOff + uv[1] * side);
          const boxSize = item.key === "monitor" ? 96 : 48;
          Object.assign(btn.style, {
            left: "0px",
            top: "0px",
            transform: `translate3d(${px - boxSize / 2}px, ${py - boxSize / 2}px, 0)`,
            width: `${boxSize}px`,
            height: `${boxSize}px`,
          });
        }

        if (mobileStickyEl && companyGreeting && mobileMeta.notes?.[0]) {
          const cs = mobileMeta.notes[0].corners;
          const nc = [
            (cs[0][0] + cs[2][0]) * 0.5,
            (cs[0][1] + cs[2][1]) * 0.5,
            (cs[0][2] + cs[2][2]) * 0.5,
          ];
          const nuv = projectBlenderToProjAUv(nc);
          if (nuv) {
            mobileStickyEl.style.left = `${Math.round(leftOff + nuv[0] * side)}px`;
            mobileStickyEl.style.top = `${Math.round(topOff + nuv[1] * side)}px`;
          }
        }
      }
    }

    layoutMobileStage();
    window.addEventListener("resize", layoutMobileStage);

    // Touch-drag sideways pan across the desk on narrow portrait viewports
    let dragActive = false;
    let dragStartX = 0;
    let dragStartPan = 0.5;
    window.addEventListener(
      "pointerdown",
      (ev) => {
        if (ev.target.closest("#recruiter-panel, #room-topbar")) return;
        dragActive = true;
        dragStartX = ev.clientX;
        dragStartPan = panNorm;
      },
      { passive: true }
    );
    window.addEventListener(
      "pointermove",
      (ev) => {
        if (!dragActive) return;
        const vw = window.innerWidth;
        const side = Math.max(vw, Math.round(window.innerHeight * 0.96));
        const span = Math.max(1, side - vw);
        const delta = (dragStartX - ev.clientX) / span;
        panNorm = Math.max(0.08, Math.min(0.92, dragStartPan + delta));
        layoutMobileStage();
      },
      { passive: true }
    );
    window.addEventListener("pointerup", () => {
      dragActive = false;
    });
    window.addEventListener("pointercancel", () => {
      dragActive = false;
    });

    // Gentle gyroscope tilt parallax on physical phones (respects prefers-reduced-motion)
    if (!prefersReducedMotion && "DeviceOrientationEvent" in window) {
      window.addEventListener(
        "deviceorientation",
        (ev) => {
          if (dragActive || typeof ev.gamma !== "number") return;
          const targetTilt = Math.max(-0.06, Math.min(0.06, (ev.gamma / 35) * 0.06));
          if (Math.abs(targetTilt - tiltOffset) > 0.002) {
            tiltOffset = tiltOffset * 0.8 + targetTilt * 0.2;
            layoutMobileStage();
          }
        },
        { passive: true }
      );
    }

    let mobileLampOn = true;
    let mobileOffLoaded = false;
    toggleLampFn = () => {
      if (!mobileOffLoaded) {
        mobileOffLoaded = true;
        const offImg = document.getElementById("room-mobile-off-img");
        if (offImg) {
          offImg.src = "/room/projA_off.webp";
        }
      }
      mobileLampOn = !mobileLampOn;
      playSwitchClick(mobileLampOn);
      root.classList.toggle("lamp-off", !mobileLampOn);
      const lampBtn = hotspotButtons.get("lamp");
      if (lampBtn) lampBtn.setAttribute("aria-pressed", String(mobileLampOn));
      showToast(mobileLampOn ? "Desk lamp switched on." : "Desk lamp switched off.", 1800);
    };

    if (loadFillEl) loadFillEl.style.width = "100%";
    root.classList.add("is-ready");
    if (loaderEl) loaderEl.classList.add("is-ready");
    window.setTimeout(() => {
      window.__roomReady = true;
    }, 300);
    return;
  }

  // =========================================================================
  // STATIC ROOM-STILL FALLBACK (When WebGL/3D is disabled or fails to load)
  // =========================================================================
  function activateStaticFallback() {
    isStaticFallback = true;
    webglReady = false;
    root.classList.add("is-static-fallback", "is-ready");
    if (loaderEl) loaderEl.classList.add("is-ready");
    if (loadFillEl) loadFillEl.style.width = "100%";

    // Position the 8 accessible desk hotspot buttons across the 16:9 room still so every object still works!
    for (const item of DISCOVERABLE_ITEMS) {
      const btn = hotspotButtons.get(item.key);
      if (!btn || !item.mobilePos) continue;
      Object.assign(btn.style, {
        left: `${item.mobilePos.left}%`,
        top: `${item.mobilePos.top}%`,
        width: `${item.mobilePos.width}%`,
        height: `${item.mobilePos.height}%`,
        transform: "none",
      });
      btn.classList.remove("is-unplaced");
    }

    let fallbackLampOn = true;
    toggleLampFn = () => {
      fallbackLampOn = !fallbackLampOn;
      playSwitchClick(fallbackLampOn);
      const posterImg = document.querySelector("#room-poster-pic img");
      if (posterImg) {
        posterImg.style.filter = fallbackLampOn ? "none" : "brightness(0.45)";
      }
      const lampBtn = hotspotButtons.get("lamp");
      if (lampBtn) lampBtn.setAttribute("aria-pressed", String(fallbackLampOn));
      showToast(
        fallbackLampOn ? "Desk lamp switched on." : "Desk lamp switched off.",
        1800
      );
    };

    window.__roomReady = true;
  }

  if (params.get("webgl") === "0" || !window.WebGLRenderingContext) {
    activateStaticFallback();
    return;
  }

  // =========================================================================
  // DESKTOP 3D WEBGL TWO-VIEWPOINT PROJECTION + 48-FRAME PUSH-IN FILM
  // =========================================================================
  let THREE, GLTFLoader, DRACOLoader;
  try {
    const threeMods =
      window.__ROOM_THREE__ ||
      (await (async () => {
        const [t, g, d] = await Promise.all([
          import("three"),
          import("three/addons/loaders/GLTFLoader.js"),
          import("three/addons/loaders/DRACOLoader.js"),
        ]);
        return { THREE: t, GLTFLoader: g.GLTFLoader, DRACOLoader: d.DRACOLoader };
      })());
    THREE = threeMods.THREE;
    GLTFLoader = threeMods.GLTFLoader;
    DRACOLoader = threeMods.DRACOLoader;
  } catch (err) {
    console.warn("[Adrian's Room] 3D modules unavailable, showing room still:", err);
    activateStaticFallback();
    return;
  }

  // Detect modern AVIF -> WebP -> JPG texture support so desktop loads ~543 KB instead of 774 KB
  async function detectBestImageExt() {
    const probes = [
      ["avif", "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A="],
      ["webp", "data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA"],
    ];
    for (const [ext, uri] of probes) {
      const ok = await new Promise((res) => {
        const im = new Image();
        im.onload = () => res(im.width > 0);
        im.onerror = () => res(false);
        im.src = uri;
      });
      if (ok) return ext;
    }
    return "jpg";
  }

  const IMG_EXT = await detectBestImageExt();
  const yieldTask = () => new Promise((r) => window.setTimeout(r, 0));
  const B = (a) => new THREE.Vector3(a[0], a[2], -a[1]); // Blender (x, y, z-up) -> Three.js (x, y-up, -z)
  const D2R = Math.PI / 180;
  const MAX_FOV = 71.5; // Matches approved v8.1 CamPreview 71.5 deg inside CamA's 75.5 deg render

  const canvasWrap = document.getElementById("room-canvas-wrap");
  const pickDpr = () => Math.min(window.devicePixelRatio || 1, 2, Math.max(0.85, 1500 / window.innerHeight));
  let DPR = pickDpr();

  // Kick off network fetches before WebGL context init so network & GPU setup overlap cleanly
  const prog = { meta: 0, glb: 0, texA: 0 };
  const updateLoadBar = () => {
    if (!loadFillEl) return;
    const pct = Math.round(10 + 90 * (prog.meta * 0.08 + prog.glb * 0.42 + prog.texA * 0.5));
    loadFillEl.style.width = `${pct}%`;
  };

  const draco = new DRACOLoader().setDecoderPath("/room/draco/");
  const gltfLoader = new GLTFLoader().setDRACOLoader(draco);
  const texLoader = new THREE.TextureLoader();

  const metaPromise = fetch("/room/room.json")
    .then((r) => r.json())
    .then((m) => {
      prog.meta = 1;
      updateLoadBar();
      return m;
    });
  const glbPromise = gltfLoader
    .loadAsync("/room/room.glb", (ev) => {
      if (ev.total) {
        prog.glb = ev.loaded / ev.total;
        updateLoadBar();
      }
    })
    .then((g) => {
      prog.glb = 1;
      updateLoadBar();
      return g;
    });
  const rawTexAPromise = (async () => {
    const tryBitmap = async (url) => {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      if (typeof createImageBitmap === "function") {
        const bmp = await createImageBitmap(blob, {
          imageOrientation: "flipY",
          premultiplyAlpha: "none",
          colorSpaceConversion: "none",
        });
        const tex = new THREE.Texture(bmp);
        tex.flipY = false;
        tex.needsUpdate = true;
        return tex;
      }
      return texLoader.loadAsync(url);
    };
    const t = await tryBitmap(`/room/projA.${IMG_EXT}`).catch(() =>
      texLoader.loadAsync("/room/projA.jpg")
    );
    prog.texA = 1;
    updateLoadBar();
    return t;
  })();

  await yieldTask();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
    });
  } catch (err) {
    console.warn("[Adrian's Room] WebGLRenderer unavailable, showing room still:", err);
    activateStaticFallback();
    return;
  }
  renderer.setPixelRatio(DPR);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // AgX grading already baked in Blender Cycles
  renderer.domElement.addEventListener("webglcontextlost", (ev) => {
    ev.preventDefault();
    activateStaticFallback();
  });
  canvasWrap.appendChild(renderer.domElement);

  await yieldTask();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080c15);
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.02, 40);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function tuneRawDisplayTex(t, useMipmaps = false) {
    // Keep raw AgX sRGB bytes untouched so <picture> poster -> WebGL projA -> H.264 push-in -> projB match 1:1!
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = maxAniso;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    if (useMipmaps) {
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
    } else {
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
    }
    t.magFilter = THREE.LinearFilter;
    return t;
  }
  async function loadRawDisplayTex(baseName) {
    const loadOne = async (url) => {
      if (typeof createImageBitmap === "function") {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const blob = await resp.blob();
        const bmp = await createImageBitmap(blob, {
          imageOrientation: "flipY",
          premultiplyAlpha: "none",
          colorSpaceConversion: "none",
        });
        const tex = new THREE.Texture(bmp);
        tex.flipY = false;
        tex.needsUpdate = true;
        return tex;
      }
      return texLoader.loadAsync(url);
    };
    const raw = await loadOne(`/room/${baseName}.${IMG_EXT}`).catch(() =>
      texLoader.loadAsync(`/room/${baseName}.jpg`)
    );
    return tuneRawDisplayTex(raw, false);
  }

  let meta, gltf, texARaw;
  try {
    [meta, gltf, texARaw] = await Promise.all([
      metaPromise,
      glbPromise,
      rawTexAPromise,
    ]);
  } catch (err) {
    console.warn("[Adrian's Room] 3D assets failed to load, showing room still:", err);
    activateStaticFallback();
    return;
  }
  const texA = tuneRawDisplayTex(texARaw, false);
  await yieldTask();

  // Build two-viewpoint projector matrices & depth shadow maps
  const PN = 0.08;
  const PF = 12.0;
  function makeProjector(c) {
    const cam = new THREE.PerspectiveCamera(c.fov, 1, PN, PF);
    cam.position.copy(B(c.pos));
    cam.up.copy(B(c.up));
    cam.lookAt(B(c.pos).add(B(c.fwd)));
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();
    return {
      cam,
      vp: new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    };
  }

  const projA = makeProjector(meta.camA);
  const projB = makeProjector(meta.camB);

  const perPxA = ((2 * Math.tan((meta.camA.fov * Math.PI) / 360)) / 2048).toFixed(6);
  const perPxB = ((2 * Math.tan((meta.camB.fov * Math.PI) / 360)) / 2048).toFixed(6);

  const dummyTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  dummyTex.needsUpdate = true;

  const roomMat = new THREE.ShaderMaterial({
    uniforms: {
      tA: { value: texA },
      tAoff: { value: texA },
      tB: { value: texA },
      uVPa: { value: projA.vp },
      uVPb: { value: projB.vp },
      tDa: { value: dummyTex },
      tDb: { value: dummyTex },
      uCa: { value: projA.cam.position.clone() },
      uCb: { value: projB.cam.position.clone() },
      uMixB: { value: 0 },
      uHasB: { value: 0 },
      uLamp: { value: 1 },
      uHasOff: { value: 0 },
      uLip: { value: 0 },
      uScrC: { value: new THREE.Vector3() },
      uScrH: { value: new THREE.Vector2(1, 1) },
      uB0: { value: 0.004 },
      uBs: { value: 1.1 },
    },
    vertexShader: `
      uniform mat4 uVPa, uVPb;
      varying vec4 vPa, vPb;
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vPa = uVPa * w;
        vPb = uVPb * w;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: `
      uniform sampler2D tA, tAoff, tB, tDa, tDb;
      uniform float uMixB, uHasB, uLamp, uHasOff, uLip, uB0, uBs;
      uniform vec3 uCa, uCb, uScrC;
      uniform vec2 uScrH;
      varying vec4 vPa, vPb;
      varying vec3 vW;

      float lin(float d) {
        return (2.0 * ${PN.toFixed(2)} * ${PF.toFixed(1)}) / (${(PF + PN).toFixed(2)} - (d * 2.0 - 1.0) * ${(PF - PN).toFixed(2)});
      }
      float slack(vec3 n, vec3 c, float dist, float per) {
        float k = max(abs(dot(n, normalize(c - vW))), 0.05);
        return clamp(uB0 + dist * per * uBs * sqrt(1.0 - k * k) / k, uB0, 0.022);
      }
      float seen(sampler2D dm, vec2 uv, float fd, float b) {
        vec2 c = clamp(uv, 0.003, 0.997);
        const float T = 1.0 / 1024.0;
        float far = max(
          max(texture2D(dm, c).r, texture2D(dm, c + vec2(T, 0.0)).r),
          max(texture2D(dm, c - vec2(T, 0.0)).r, max(texture2D(dm, c + vec2(0.0, T)).r, texture2D(dm, c - vec2(0.0, T)).r))
        );
        float near = min(
          min(texture2D(dm, c + vec2(2.0 * T, 0.0)).r, texture2D(dm, c - vec2(2.0 * T, 0.0)).r),
          min(texture2D(dm, c + vec2(0.0, 2.0 * T)).r, texture2D(dm, c - vec2(0.0, 2.0 * T)).r)
        );
        return step(fd, lin(far) + b) * step(fd, lin(near) + 0.012 + b * 2.0);
      }
      float inside(vec2 uv, float w) {
        vec2 e = smoothstep(vec2(0.0), vec2(0.02), uv) * smoothstep(vec2(0.0), vec2(0.02), 1.0 - uv);
        return e.x * e.y * step(0.0, w);
      }
      vec3 fillSample(sampler2D tex, sampler2D dm, vec2 uv, float fd, vec3 fallback) {
        vec3 acc = vec3(0.0);
        float n = 0.0;
        const float R1 = 0.006;
        const float R2 = 0.018;
        vec2 o0 = clamp(uv + vec2(R1, 0.0), 0.002, 0.998);
        vec2 o1 = clamp(uv + vec2(-R1, 0.0), 0.002, 0.998);
        vec2 o2 = clamp(uv + vec2(0.0, R1), 0.002, 0.998);
        vec2 o3 = clamp(uv + vec2(0.0, -R1), 0.002, 0.998);
        vec2 o4 = clamp(uv + vec2(R2, R2), 0.002, 0.998);
        vec2 o5 = clamp(uv + vec2(-R2, R2), 0.002, 0.998);
        float w0 = step(fd - 0.02, lin(texture2D(dm, o0).r));
        float w1 = step(fd - 0.02, lin(texture2D(dm, o1).r));
        float w2 = step(fd - 0.02, lin(texture2D(dm, o2).r));
        float w3 = step(fd - 0.02, lin(texture2D(dm, o3).r));
        float w4 = step(fd - 0.02, lin(texture2D(dm, o4).r)) * 0.5;
        float w5 = step(fd - 0.02, lin(texture2D(dm, o5).r)) * 0.5;
        acc = texture2D(tex, o0).rgb * w0 + texture2D(tex, o1).rgb * w1 +
              texture2D(tex, o2).rgb * w2 + texture2D(tex, o3).rgb * w3 +
              texture2D(tex, o4).rgb * w4 + texture2D(tex, o5).rgb * w5;
        n = w0 + w1 + w2 + w3 + w4 + w5;
        return n > 0.01 ? acc / n : fallback * 0.55;
      }

      void main() {
        vec2 ua = vPa.xy / vPa.w * 0.5 + 0.5;
        float ina = inside(ua, vPa.w);
        vec2 ca2 = clamp(ua, 0.001, 0.999);
        vec3 ca = texture2D(tA, ca2).rgb;
        if (uHasOff > 0.5 && uLamp < 0.999) {
          ca = mix(texture2D(tAoff, ca2).rgb, ca, uLamp);
        }

        // Fast exact path in seated chair view (mathematically identical to viewpoint lock below, skipping 9-tap depth fetches)
        if (uMixB < 0.001 && ina > 0.999 && distance(cameraPosition, uCa) < 0.04) {
          if (uLip > 0.001) {
            vec2 dd = abs(vW.xy - uScrC.xy) - uScrH;
            float o = max(dd.x, dd.y);
            float k = (1.0 - smoothstep(0.006, 0.018, o)) * (1.0 - smoothstep(0.03, 0.07, abs(vW.z - uScrC.z)));
            ca *= 1.0 - uLip * 0.72 * k;
          }
          gl_FragColor = vec4(ca, 1.0);
          return;
        }

        vec2 ub = vPb.xy / vPb.w * 0.5 + 0.5;
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        float inb = inside(ub, vPb.w) * uHasB;
        float ia = ina > 0.0 ? ina * seen(tDa, ua, vPa.w, slack(n, uCa, vPa.w, ${perPxA})) : 0.0;
        float ib = inb > 0.0 ? inb * seen(tDb, ub, vPb.w, slack(n, uCb, vPb.w, ${perPxB})) : 0.0;
        vec3 cb = inb > 0.0 ? texture2D(tB, clamp(ub, 0.001, 0.999)).rgb : ca;

        vec3 col;
        if (ia + ib < 0.02) {
          if (inb > 0.5 && (uMixB > 0.5 || ina < 0.02)) col = fillSample(tB, tDb, ub, vPb.w, cb);
          else if (ina > 0.02) col = mix(ca * 0.6, fillSample(tA, tDa, ua, vPa.w, ca), uHasOff > 0.5 ? uLamp : 1.0);
          else col = ca;
        } else {
          float wb = ib * max(uMixB, 1.0 - ia);
          col = mix(ca, cb, wb);
        }

        // Exact viewpoint lock when seated or parked on the monitor glass
        col = mix(col, ca, ina * (1.0 - smoothstep(0.04, 0.09, distance(cameraPosition, uCa))));
        col = mix(col, cb, inb * uMixB * (1.0 - smoothstep(0.003, 0.02, distance(cameraPosition, uCb))));

        if (uLip > 0.001) {
          vec2 dd = abs(vW.xy - uScrC.xy) - uScrH;
          float o = max(dd.x, dd.y);
          float k = (1.0 - smoothstep(0.006, 0.018, o)) * (1.0 - smoothstep(0.03, 0.07, abs(vW.z - uScrC.z)));
          col *= 1.0 - uLip * 0.72 * k;
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });

  // Use the exact Cycles-rendered monitor glass (projA / projB) on Screen so poster -> room -> push-in -> projB match 100% with zero font jump,
  // plus a dark-terminal-mask quad aligned to the exact baked "$ BUILD --AFTER-5 █" cursor pixel coords so the baked cursor blinks on & off!
  const cursorMat = new THREE.MeshBasicMaterial({
    color: 0x0b101d,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    toneMapped: false,
  });

  let screenMesh = null;
  const pickables = [];
  const roomMeshes = [];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.material = roomMat;
    roomMeshes.push(o);
    if (/screen/i.test(o.name) || /screen/i.test(o.parent?.name || "")) {
      screenMesh = o;
    }
    pickables.push(o);
  });
  scene.add(gltf.scene);
  scene.updateMatrixWorld(true);
  await yieldTask();

  const cursorMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.011, 0.019), cursorMat);
  {
    // Exact 3D pixel center of the baked cursor block in build_monitor_screen_tex (x=519.5/1680, y=152/720)
    const sc3 = B(meta.screen.center);
    cursorMesh.position.set(sc3.x - 0.1603, sc3.y + 0.1054, sc3.z + 0.0015);
    cursorMesh.renderOrder = 5;
    scene.add(cursorMesh);
  }

  const depthOverrideMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  function renderDepthFrom(cam) {
    const rt = new THREE.WebGLRenderTarget(1024, 1024, {
      depthTexture: new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType),
    });
    rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter;
    scene.overrideMaterial = depthOverrideMat;
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    scene.overrideMaterial = null;
    return rt.depthTexture;
  }

  let depthAReady = false;
  let depthBReady = false;
  function ensureDepthMaps() {
    if (!depthAReady) {
      depthAReady = true;
      roomMat.uniforms.tDa.value = renderDepthFrom(projA.cam);
    }
    if (!depthBReady) {
      depthBReady = true;
      roomMat.uniforms.tDb.value = renderDepthFrom(projB.cam);
    }
  }

  const screenCenter = B(meta.screen.center);
  const screenCorners3D = (meta.screen.corners || []).map(B);
  roomMat.uniforms.uScrC.value.copy(screenCenter);
  roomMat.uniforms.uScrH.value.set(meta.screen.w / 2, meta.screen.h / 2);

  // 0) Live 3D-registered screen glow quad across the 4 monitor corners (breathes subtly during chair view & push-in)
  const screenGlowMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 c = (vUv - 0.5) * 2.0;
        float vig = max(0.0, 1.0 - dot(c * vec2(0.82, 0.95), c * vec2(0.82, 0.95)));
        float pulse = 0.022 + 0.014 * sin(uTime * 1.35);
        vec3 tint = mix(vec3(0.22, 0.46, 0.88), vec3(0.95, 0.68, 0.30), smoothstep(-0.6, 0.7, -c.x * 0.5 + c.y * 0.4));
        float a = vig * pulse;
        gl_FragColor = vec4(tint * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const screenGlowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(meta.screen.w, meta.screen.h),
    screenGlowMat
  );
  screenGlowMesh.position.set(screenCenter.x, screenCenter.y, screenCenter.z + 0.001);
  screenGlowMesh.renderOrder = 4;
  scene.add(screenGlowMesh);

  // =========================================================================
  // LIVE 3D-REGISTERED ATMOSPHERE LAYERS (Stay locked to the 48-frame push-in film!)
  //   1) String lights warm twinkle (meta.bulbs)
  //   2) ZimaBoard network/disk blinking LED (meta.zimaLed)
  //   3) Handwritten 3D sticky notes on monitor bezel (meta.notes -> /room/hi/<company>)
  // =========================================================================

  // 1) String-light warm bulb halos
  const stringGlowMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDpr: { value: DPR } },
    vertexShader: `
      attribute float seed;
      uniform float uTime, uDpr;
      varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vA = 0.55 + 0.45 * sin(uTime * (0.8 + fract(seed) * 1.4) + seed * 7.0);
        gl_PointSize = 22.0 * uDpr * (1.5 / max(0.25, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = pow(max(0.0, 1.0 - d), 2.3) * vA * 0.42;
        gl_FragColor = vec4(vec3(1.0, 0.72, 0.36) * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  {
    const pos = [];
    const seeds = [];
    for (const b of meta.bulbs || []) {
      const v = B(b);
      pos.push(v.x, v.y, v.z + 0.01);
      seeds.push(Math.random() * 100);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("seed", new THREE.Float32BufferAttribute(seeds, 1));
    const pts = new THREE.Points(geo, stringGlowMat);
    pts.renderOrder = 6;
    pts.frustumCulled = false;
    scene.add(pts);
  }

  // 2) ZimaBoard blinking activity LED
  const zimaLedMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDpr: { value: DPR } },
    vertexShader: `
      uniform float uTime, uDpr;
      varying float vBlink;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float pulse = step(0.32, fract(sin(floor(uTime * 5.5) * 19.37) * 43758.54));
        vBlink = 0.25 + 0.75 * pulse;
        gl_PointSize = 15.0 * uDpr * (1.4 / max(0.25, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vBlink;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = pow(max(0.0, 1.0 - d), 2.1) * vBlink * 0.72;
        gl_FragColor = vec4(vec3(1.0, 0.68, 0.18) * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  if (meta.zimaLed) {
    const zv = B(meta.zimaLed);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([zv.x, zv.y, zv.z + 0.006], 3));
    const ledPt = new THREE.Points(geo, zimaLedMat);
    ledPt.renderOrder = 6;
    scene.add(ledPt);
  }

  // 3) Handwritten 3D sticky notes on monitor bottom bezel (greets /room/hi/<company>!)
  const noteEntries = [];
  function paintStickyNote(idx, text) {
    const entry = noteEntries[idx];
    if (!entry) return;
    const c = entry.canvas;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);

    // When greeting a company on /room/hi/<company>, draw a crisp opaque sticky-note paper sheet so the slightly enlarged note pops cleanly!
    if (entry.isGreeting) {
      ctx.fillStyle = "#f5df76";
      ctx.fillRect(8, 8, c.width - 16, c.height - 16);
      ctx.fillStyle = "#e6cc58";
      ctx.fillRect(8, 8, c.width - 16, 36);
      ctx.strokeStyle = "rgba(120, 98, 30, 0.35)";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    }

    const words = String(text || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    let fontSize = entry.isGreeting ? 112 : 96;
    let lines = [];
    for (; fontSize >= 36; fontSize -= 4) {
      ctx.font = `700 ${fontSize}px "Gochi Hand", "Segoe Print", "Bradley Hand", cursive`;
      lines = [];
      let cur = "";
      for (const w of words) {
        const cand = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(cand).width > 336 && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = cand;
        }
      }
      if (cur) lines.push(cur);
      if (lines.length * fontSize * 0.96 <= 324 && lines.every((l) => ctx.measureText(l).width <= 348)) {
        break;
      }
    }
    ctx.fillStyle = "rgba(22, 18, 14, 0.96)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lh = fontSize * 0.96;
    const y0 = 204 - ((lines.length - 1) * lh) / 2;
    lines.forEach((line, k) => ctx.fillText(line, 192, y0 + k * lh));
    entry.tex.needsUpdate = true;
  }

  // 4) Dynamic 3D sticky-note greeting overlay on monitor bottom-right bezel (active ONLY on /room/hi/<company> so all 6 Cycles-baked handwritten IT/identity sticky notes show cleanly on /room!)
  if (companyGreeting && meta.notes && meta.notes[0]) {
    const n = meta.notes[0];
    const isGreeting = true;
    let corners = n.corners.map(B); // TL, TR, BR, BL
    const center = corners
      .reduce((acc, v) => acc.add(v), new THREE.Vector3())
      .multiplyScalar(0.25);
    corners = corners.map((v) => center.clone().add(v.clone().sub(center).multiplyScalar(1.36)));
    const nrm = new THREE.Vector3()
      .subVectors(corners[1], corners[0])
      .cross(new THREE.Vector3().subVectors(corners[3], corners[0]))
      .normalize();
    if (nrm.dot(B(meta.camA.pos).sub(corners[0])) < 0) nrm.negate();

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        corners.flatMap((v) => {
          const p = v.clone().addScaledVector(nrm, 0.0024);
          return [p.x, p.y, p.z];
        }),
        3
      )
    );
    geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
    geo.setIndex([0, 3, 2, 0, 2, 1]);

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 384;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      })
    );
    mesh.renderOrder = 4;
    scene.add(mesh);
    noteEntries.push({ canvas, tex, text: companyGreeting.greeting, isGreeting });
  }

  const refreshNotes = () => noteEntries.forEach((n, i) => paintStickyNote(i, n.text));
  refreshNotes();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      refreshNotes();
      kick();
    });
  }

  // =========================================================================
  // PRE-RENDERED 48-FRAME PUSH-IN / PUSH-OUT FILM LAYER
  // =========================================================================
  const PATH = {
    frames: 48,
    fps: 24,
    t0: Math.tan((meta.camA.fov * Math.PI) / 360),
    t1: Math.tan((meta.camB.fov * Math.PI) / 360),
  };

  const filmMat = new THREE.ShaderMaterial({
    uniforms: {
      tV: { value: null },
      uScale: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: `
      uniform vec2 uScale;
      varying vec2 vUv;
      void main() {
        vUv = 0.5 + position.xy * uScale * 0.5;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tV;
      varying vec2 vUv;
      void main() {
        vec3 c = texture2D(tV, clamp(vUv, 0.0, 1.0)).rgb;
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });
  const filmQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), filmMat);
  filmQuad.frustumCulled = false;
  filmQuad.renderOrder = -10;
  filmQuad.visible = false;
  scene.add(filmQuad);

  const depthOnlyMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const films = {};

  function preloadFilms() {
    if (films.in || prefersReducedMotion || params.has("nofilm")) return;
    const canWebm = document.createElement("video").canPlayType('video/webm; codecs="vp9"');
    for (const dir of ["in", "out"]) {
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.setAttribute("muted", "");
      // Preload push-in immediately when triggered; defer push-out body until visitor enters monitor
      v.preload = dir === "in" ? "auto" : "metadata";
      // Prefer compact H.264 MP4 (688 KB, hardware-accelerated everywhere) with WebM fallback
      v.src = `/room/push-${dir}.mp4`;
      v.addEventListener(
        "error",
        () => {
          if (canWebm && !v.src.endsWith(".webm")) {
            v.src = `/room/push-${dir}.webm`;
            v.load();
          }
        },
        { once: true }
      );
      v.load();
      const tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.NoColorSpace;
      tex.generateMipmaps = false;
      tex.minFilter = tex.magFilter = THREE.LinearFilter;
      films[dir] = { v, tex, mt: 0, seen: false, failed: false };
    }
  }

  function startFilm(dir, rate = 1.0) {
    if (prefersReducedMotion || lampTarget < 0.5) return null; // If lamp is off, move via live projection so room stays dark!
    const f = films[dir];
    if (!f || f.v.readyState < 3 || f.v.error) return null;
    f.mt = 0;
    f.seen = false;
    f.failed = false;
    try {
      f.v.currentTime = 0;
      f.v.playbackRate = rate;
    } catch (_) {
      return null;
    }
    if (f.v.requestVideoFrameCallback) {
      const onFrame = (_, md) => {
        f.mt = md.mediaTime;
        f.seen = true;
        if (zoom && zoom.film === f) f.v.requestVideoFrameCallback(onFrame);
      };
      f.v.requestVideoFrameCallback(onFrame);
    }
    const p = f.v.play();
    if (p && p.catch) p.catch(() => (f.failed = true));
    return f;
  }

  function getFilmFrame(f) {
    if (!f.v.requestVideoFrameCallback) {
      f.mt = f.v.currentTime;
      f.seen = f.v.currentTime > 0;
    }
    return Math.max(0, Math.min(PATH.frames - 1, Math.round(f.mt * PATH.fps)));
  }

  function setFilmVisible(f) {
    const on = Boolean(f);
    if (filmQuad.visible === on) return;
    filmQuad.visible = on;
    if (on) filmMat.uniforms.tV.value = f.tex;
    for (const m of roomMeshes) m.material = on ? depthOnlyMat : roomMat;
  }

  // =========================================================================
  // CAMERA FRAMING, HOTSPOT PROJECTION & LIVE PORTFOLIO IFRAME
  // =========================================================================
  const camPosA = B(meta.camA.pos);
  const camUpA = B(meta.camA.up);
  const fwdA = B(meta.camA.fwd).normalize();
  const lookTargetA = camPosA.clone().addScaledVector(fwdA, camPosA.distanceTo(screenCenter));
  const UP_WORLD = new THREE.Vector3(0, 1, 0);

  function computeRoomFov() {
    const aspect = window.innerWidth / window.innerHeight;
    return aspect >= 1
      ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(MAX_FOV) / 2) / aspect))
      : MAX_FOV;
  }

  function applyRoomFov() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = computeRoomFov();
    camera.updateProjectionMatrix();
  }

  applyRoomFov();
  camera.up.copy(camUpA);
  camera.position.copy(camPosA);
  camera.lookAt(lookTargetA);
  camera.updateMatrixWorld(true);

  // Build 3D bounding boxes for raycasting & non-overlapping 2D accessible button projection
  const hotSource = {
    certificate: [
      [-0.88, 0.68, 1.66],
      [-0.71, 0.78, 1.80],
    ],
    ...(meta.hot || {}),
  };
  const hotBoxes = [];
  for (const [k, b] of Object.entries(hotSource)) {
    const box = new THREE.Box3(
      new THREE.Vector3(b[0][0], b[0][2], -b[1][1]),
      new THREE.Vector3(b[1][0], b[1][2], -b[0][1])
    ).expandByScalar(0.028);
    const sz = box.getSize(new THREE.Vector3());
    hotBoxes.push({ key: k, box, vol: sz.x * sz.y * sz.z });
  }
  hotBoxes.sort((a, b) => a.vol - b.vol);

  // Tight non-overlapping 3D focus boxes so adjacent props (e.g. globe vs cyberdeck/mug/bull, lamp vs headphones/zimaboard/notebook) never overlap in 2D
  const HOT_BOX_OVERRIDES = {
    monitor: [
      [-0.43, 0.445, 0.89],
      [0.43, 0.52, 1.30],
    ],
    globe: [
      [0.675, 0.35, 0.87],
      [0.955, 0.61, 1.18],
    ],
    lamp: [
      [-0.95, 0.24, 0.99],
      [-0.55, 0.46, 1.40],
    ],
    hoodie: [
      [-0.86, -0.35, 0.51],
      [-0.51, -0.05, 0.765],
    ],
  };
  const FOREGROUND_HOT_KEYS = new Set(["cyberdeck", "zimaboard", "notebook", "mug"]);

  const tmpProj = new THREE.Vector3();
  function updateProjectedHotspotButtons() {
    for (const item of DISCOVERABLE_ITEMS) {
      const btn = hotspotButtons.get(item.key);
      const hb = HOT_BOX_OVERRIDES[item.key] || meta.hot?.[item.key];
      if (!btn || !hb) continue;

      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      let anyInFront = false;
      const zVals = [hb[0][2], hb[1][2]];
      for (const xi of [0, 1]) {
        for (const yi of [0, 1]) {
          for (const zv of zVals) {
            tmpProj.set(hb[xi][0], zv, -hb[yi][1]).project(camera);
            if (tmpProj.z < 1.0) anyInFront = true;
            const sx = ((tmpProj.x + 1) * 0.5) * window.innerWidth;
            const sy = ((1 - tmpProj.y) * 0.5) * window.innerHeight;
            if (sx < minX) minX = sx;
            if (sx > maxX) maxX = sx;
            if (sy < minY) minY = sy;
            if (sy > maxY) maxY = sy;
          }
        }
      }
      if (!anyInFront) continue;
      const left = Math.max(0, Math.min(window.innerWidth - 44, Math.round(minX)));
      const top = Math.max(0, Math.min(window.innerHeight - 44, Math.round(minY)));
      const width = Math.max(44, Math.min(window.innerWidth - left, Math.round(maxX - minX)));
      const height = Math.max(44, Math.min(window.innerHeight - top, Math.round(maxY - minY)));

      const txKey = `${left},${top}`;
      if (btn.dataset.xy !== txKey) {
        btn.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        btn.dataset.xy = txKey;
      }
      if (btn.dataset.w !== String(width)) {
        btn.style.width = `${width}px`;
        btn.dataset.w = String(width);
      }
      if (btn.dataset.h !== String(height)) {
        btn.style.height = `${height}px`;
        btn.dataset.h = String(height);
      }
      const zStr = FOREGROUND_HOT_KEYS.has(item.key) ? "7" : "5";
      if (btn.dataset.z !== zStr) {
        btn.style.zIndex = zStr;
        btn.dataset.z = zStr;
      }
      if (btn.classList.contains("is-unplaced")) {
        btn.classList.remove("is-unplaced");
      }
    }
  }
  updateProjectedHotspotButtons();

  // Parked camera pose right at CamB so projB is razor-sharp & monitor glass fills ~88% width
  function computeParkPose() {
    const pos = B(meta.camB.pos);
    const d = pos.distanceTo(screenCenter);
    const sw = meta.screen.w;
    const sh = meta.screen.h;
    const th = Math.max(sh / 0.78 / 2 / d, sw / 0.88 / 2 / (d * camera.aspect));
    return {
      pos,
      look: screenCenter.clone(),
      fov: (2 * Math.atan(th)) / D2R,
    };
  }

  let iframeEl = null;
  let siteReady = false;
  let queuedNav = null;
  let zoomed = false;
  let zoom = null;
  let revealAt = 0;

  function fitIframeVirtualSize(w, h) {
    if (!iframeEl || w <= 0 || h <= 0) return;
    // Render 1:1 native pixels on standard 1280+ / 1440+ monitors; scale smoothly only on smaller windows
    const k = Math.min(1, h / 460, w / 980);
    if (k < 0.99) {
      Object.assign(iframeEl.style, {
        width: `${Math.round(w / k)}px`,
        height: `${Math.round(h / k)}px`,
        transform: `scale(${k})`,
        transformOrigin: "0 0",
      });
    } else {
      Object.assign(iframeEl.style, {
        width: "100%",
        height: "100%",
        transform: "none",
      });
    }
  }

  function placeMonitorFrame() {
    const pts =
      screenCorners3D.length === 4
        ? screenCorners3D.map((v) => v.clone().project(camera))
        : [-1, 1].flatMap((sx) =>
            [-1, 1].map((sy) =>
              new THREE.Vector3(
                screenCenter.x + (sx * meta.screen.w) / 2,
                screenCenter.y + (sy * meta.screen.h) / 2,
                screenCenter.z
              ).project(camera)
            )
          );
    const xs = pts.map((v) => ((v.x + 1) * 0.5) * window.innerWidth);
    const ys = pts.map((v) => ((1 - v.y) * 0.5) * window.innerHeight);
    const l = Math.round(Math.min(...xs));
    const t = Math.round(Math.min(...ys));
    const w = Math.max(100, Math.round(Math.max(...xs) - l));
    const h = Math.max(60, Math.round(Math.max(...ys) - t));
    Object.assign(screenFrameEl.style, {
      left: `${l}px`,
      top: `${t}px`,
      width: `${w}px`,
      height: `${h}px`,
    });
    fitIframeVirtualSize(w, h);
  }

  function buildEmbeddedUrl(section, project) {
    const u = new URL("/desktop", window.location.origin);
    u.searchParams.set("embedded", "1");
    u.searchParams.set("section", section || "projects");
    if (project) u.searchParams.set("project", project);
    return u.pathname + u.search;
  }

  function postNavigateToIframe(section, project) {
    if (!iframeEl || !iframeEl.contentWindow) return;
    try {
      iframeEl.contentWindow.postMessage(
        { adrianRoom: "navigate", section: section || "projects", project: project || null },
        window.location.origin
      );
    } catch (_) {}
  }

  function ensurePortfolioIframe(section, project) {
    if (btnFullEl) {
      const hashMap = {
        projects: "#projects",
        tolu: "#tolu",
        notes: "#notes",
        travel: "#travel",
        homelab: "#homelab",
        ba5: "#ba5",
        about: "#about",
        contact: "#contact",
        credentials: "#credentials",
        experience: "#experience",
      };
      btnFullEl.setAttribute(
        "href",
        `/desktop${hashMap[section] || "#projects"}`
      );
    }

    if (iframeEl) {
      if (siteReady) {
        postNavigateToIframe(section, project);
      } else {
        queuedNav = { section, project };
      }
      return;
    }

    iframeEl = document.createElement("iframe");
    iframeEl.title = "Adrian Williams · Live Desktop Portfolio";
    iframeEl.allow = "fullscreen; clipboard-write";
    fitIframeVirtualSize(
      parseFloat(screenFrameEl.style.width) || 1100,
      parseFloat(screenFrameEl.style.height) || 480
    );
    const embeddedUrl = buildEmbeddedUrl(section, project);
    iframeEl.setAttribute("src", embeddedUrl);
    screenFrameEl.prepend(iframeEl);

    // Fallback reveal guard so slow loads never leave the monitor blank
    window.setTimeout(() => {
      if (!siteReady) {
        siteReady = true;
        revealLiveScreen();
      }
    }, 4500);
  }

  function revealLiveScreen() {
    if (!zoomed || !siteReady || screenFrameEl.classList.contains("is-live")) return;
    if (queuedNav) {
      postNavigateToIframe(queuedNav.section, queuedNav.project);
      queuedNav = null;
    }
    screenFrameEl.classList.add("is-live");
    try {
      iframeEl.focus();
    } catch (_) {}
    revealAt = performance.now();
    kick();
  }

  window.addEventListener("message", (ev) => {
    if (ev.origin !== window.location.origin || !ev.data || typeof ev.data !== "object") return;
    if (ev.data.adrianRoom === "ready") {
      siteReady = true;
      revealLiveScreen();
    } else if (ev.data.adrianRoom === "leave") {
      leaveMonitor();
    }
  });

  openPortfolioSection = (section = "projects", project = null, fast = false) => {
    if (zoom) return;
    if (zoomed) {
      ensureProjBTexture();
    ensurePortfolioIframe(section, project);
      return;
    }
    setHoveredKey(null);

    const park = computeParkPose();

    // Pre-size monitor frame at parked pose so iframe initializes at its exact final dimensions
    const savedPos = camera.position.clone();
    const savedQuat = camera.quaternion.clone();
    const savedUp = camera.up.clone();
    const savedFov = camera.fov;
    camera.up.copy(UP_WORLD);
    camera.fov = park.fov;
    camera.updateProjectionMatrix();
    camera.position.copy(park.pos);
    camera.lookAt(park.look);
    camera.updateMatrixWorld(true);
    placeMonitorFrame();

    camera.up.copy(savedUp);
    camera.fov = savedFov;
    camera.updateProjectionMatrix();
    camera.position.copy(savedPos);
    camera.quaternion.copy(savedQuat);
    camera.updateMatrixWorld(true);

    ensureProjBTexture();
    ensurePortfolioIframe(section, project);

    // prefers-reduced-motion: no film, cut straight to the site!
    if (prefersReducedMotion) {
      zoomed = true;
      root.classList.add("is-zoomed");
      syncIndexCardAria();
      roomMat.uniforms.uMixB.value = 1;
      camera.up.copy(UP_WORLD);
      camera.fov = park.fov;
      camera.updateProjectionMatrix();
      camera.position.copy(park.pos);
      camera.lookAt(park.look);
      camera.updateMatrixWorld(true);
      placeMonitorFrame();
      revealLiveScreen();
      kick();
      return;
    }

    root.classList.add("is-zooming");
    preloadFilms();
    if (films.out && films.out.v.preload !== "auto") {
      films.out.v.preload = "auto";
      films.out.v.load();
    }
    const film = startFilm("in", fast ? 1.8 : 1.0);
    zoom = {
      t0: performance.now(),
      dur: fast ? 1050 : 2000,
      from: film ? camPosA.clone() : camera.position.clone(),
      fromLook: lookTargetA.clone(),
      to: park.pos,
      toLook: park.look,
      upFrom: camUpA.clone(),
      upTo: UP_WORLD.clone(),
      fovFrom: computeRoomFov(),
      fovTo: park.fov,
      dir: "in",
      film,
    };
    kick();
  };

  function leaveMonitor() {
    if (zoom || !zoomed) return;
    zoomed = false;
    root.classList.remove("is-zoomed");
    if (recruiterPanelEl) recruiterPanelEl.classList.remove("force-open");
    if (btnFullEl) btnFullEl.setAttribute("href", "/desktop#projects");
    syncIndexCardAria();
    screenFrameEl.classList.remove("is-live");
    cursorMesh.visible = true;

    if (prefersReducedMotion) {
      roomMat.uniforms.uMixB.value = 0;
      camera.up.copy(camUpA);
      applyRoomFov();
      camera.position.copy(camPosA);
      camera.lookAt(lookTargetA);
      camera.updateMatrixWorld(true);
      updateProjectedHotspotButtons();
      kick();
      return;
    }

    root.classList.add("is-zooming");
    const film = startFilm("out", 1.25);
    zoom = {
      t0: performance.now(),
      dur: 1550,
      from: camera.position.clone(),
      fromLook: screenCenter.clone(),
      to: camPosA.clone(),
      toLook: lookTargetA.clone(),
      upFrom: UP_WORLD.clone(),
      upTo: camUpA.clone(),
      fovFrom: camera.fov,
      fovTo: computeRoomFov(),
      dir: "out",
      film,
    };
    kick();
  }

  if (btnBackEl) {
    btnBackEl.addEventListener("click", (e) => {
      e.stopPropagation();
      leaveMonitor();
    });
  }

  // Lamp on/off toggle (swaps smoothly to projA_off)
  let lampTarget = 1;
  let lampCur = 1;
  let offLoadPromise = null;
  function ensureLampOffTexture() {
    if (!offLoadPromise) {
      offLoadPromise = loadRawDisplayTex("projA_off")
        .then((t) => {
          roomMat.uniforms.tAoff.value = t;
          roomMat.uniforms.uHasOff.value = 1;
        })
        .catch(() => {
          offLoadPromise = null;
        });
    }
    return offLoadPromise;
  }

  toggleLampFn = () => {
    const nextOn = lampTarget < 0.5;
    playSwitchClick(nextOn);
    ensureLampOffTexture().then(() => {
      if (!roomMat.uniforms.uHasOff.value) return;
      lampTarget = nextOn ? 1 : 0;
      root.classList.toggle("lamp-off", !nextOn);
      const lampBtn = hotspotButtons.get("lamp");
      if (lampBtn) lampBtn.setAttribute("aria-pressed", String(nextOn));
      showToast(nextOn ? "Desk lamp switched on." : "Desk lamp switched off.", 1800);
      kick();
    });
  };

  // Lazy-stream projB, push-in film & projA_off on first user pointer/keyboard activity (with gentle idle fallbacks) so initial load stays ultra-fast!
  let projBStarted = false;
  function ensureProjBTexture() {
    if (projBStarted) return;
    projBStarted = true;
    ensureDepthMaps();
    loadRawDisplayTex("projB")
      .then((t) => {
        roomMat.uniforms.tB.value = t;
        roomMat.uniforms.uHasB.value = 1;
        kick();
      })
      .catch(() => {});
  }
  const warmFilmsOnce = () => {
    ensureProjBTexture();
    preloadFilms();
    window.removeEventListener("pointermove", warmFilmsOnce);
    window.removeEventListener("pointerdown", warmFilmsOnce);
    window.removeEventListener("keydown", warmFilmsOnce);
  };
  window.addEventListener("pointermove", warmFilmsOnce, { passive: true, once: true });
  window.addEventListener("pointerdown", warmFilmsOnce, { passive: true, once: true });
  window.addEventListener("keydown", warmFilmsOnce, { passive: true, once: true });
  window.setTimeout(ensureProjBTexture, 6500);
  window.setTimeout(warmFilmsOnce, 7200);
  window.setTimeout(ensureLampOffTexture, 8000);

  // Pointer raycasting + subtle mouse parallax
  const mouseNorm = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  let hoveredKey = null;
  let lastInputAt = -10000;

  const ACTIONABLE_KEYS = new Set([
    ...DISCOVERABLE_ITEMS.map((d) => d.key),
    "keyboard",
    "badge",
    "certificate",
    "poster_1700",
    "poster_worldmap",
    "poster_botanical",
    "poster_music",
    "bull",
    "headphones",
    "controller",
    "watch",
    "race_bib",
    "medal",
    "sketch_server",
    "sketch_palm",
    "ringlight",
    "dumbbells",
    "shoes",
  ]);

  const EXTRA_TIPS = {
    keyboard: "Mechanical Keyboard · Coiled cable & RGB underglow",
    badge: "ID Badge · Work identity & access experience",
    certificate: "Framed Certificate · Certifications & training",
    poster_1700: "17:00 · Built After 5 studio print",
    poster_worldmap: "Travel Wall · 6 countries lived, 30+ visited",
    poster_botanical: "Botanical study · Tech + nature",
    poster_music: "Music Print · After 5, the music's louder.",
    bull: "Desk Plush Bull · Real room companion",
    headphones: "Studio Headphones · Late-night focus playlist",
    controller: "Wireless Controller · Unwinding after a build",
    watch: "Sports Watch · Pacing 10K miles after 5",
    race_bib: "Race Bib #517 · 10K race",
    medal: "Race Medal & Trophy · Distance running",
    sketch_server: "Taped Sketch · Homelab rack diagram",
    sketch_palm: "Taped Sketch · Coastal run & palms",
    ringlight: "Creator Ring Light · Tech content (@adriandior1)",
    dumbbells: "Hex Dumbbells · Post-work training",
    shoes: "Running Shoes · Miles after 5",
  };

  function pickRoomObject(clientX, clientY) {
    raycaster.setFromCamera(
      new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -((clientY / window.innerHeight) * 2 - 1)),
      camera
    );
    const hit = raycaster.intersectObjects(pickables, false)[0];
    if (!hit) return null;
    if (hit.object === screenMesh) return "monitor";
    const found = hotBoxes.find((b) => ACTIONABLE_KEYS.has(b.key) && b.box.containsPoint(hit.point));
    return found ? found.key : null;
  }

  function setHoveredKey(k, cx = 0, cy = 0) {
    if (k !== hoveredKey) {
      hoveredKey = k;
      renderer.domElement.style.cursor = k ? "pointer" : "default";
      if (tooltipEl) {
        const disc = DISCOVERABLE_ITEMS.find((d) => d.key === k);
        tooltipEl.textContent = disc ? disc.shortLabel : EXTRA_TIPS[k] || "";
        tooltipEl.classList.toggle("is-on", Boolean(k) && !isCoarse);
      }
    }
    if (k && tooltipEl) {
      tooltipEl.style.left = `${Math.min(window.innerWidth - 180, cx + 16)}px`;
      tooltipEl.style.top = `${Math.min(window.innerHeight - 40, cy + 18)}px`;
    }
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      lastInputAt = performance.now();
      mouseNorm.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
      if (e.pointerType !== "touch" && !zoom && !zoomed && e.target === renderer.domElement) {
        const k = pickRoomObject(e.clientX, e.clientY);
        setHoveredKey(k, e.clientX, e.clientY);
      } else if (hoveredKey) {
        setHoveredKey(null);
      }
      kick();
    },
    { passive: true }
  );

  renderer.domElement.addEventListener("click", (e) => {
    if (zoom || zoomed) return;
    const k = pickRoomObject(e.clientX, e.clientY);
    if (!k) {
      return;
    }
    if (DISCOVERABLE_ITEMS.some((d) => d.key === k)) {
      triggerObjectAction(k);
    } else if (k === "keyboard") {
      triggerObjectAction("monitor");
    } else if (k === "badge") {
      openPortfolioSection("experience", null, false);
    } else if (k === "certificate") {
      openPortfolioSection("credentials", null, false);
    } else if (k === "poster_1700") {
      triggerObjectAction("hoodie");
    } else if (k === "poster_worldmap") {
      triggerObjectAction("globe");
    } else if (k === "poster_botanical") {
      showToast("Original botanical print, balancing homelab hardware with trailing ivy.", 2800);
    } else if (k === "poster_music") {
      showToast("After 5, the music's louder.", 2800);
    } else if (k === "bull") {
      showToast("Plush desk bull, a real fixture from my desk corner keeping watch over late-night builds.", 3200);
    } else if (k === "headphones") {
      showToast("Over-ear studio headphones, dialed in for after-hours coding sessions.", 2800);
    } else if (k === "controller") {
      showToast("Wireless controller, quick gaming break once the homelab build passes.", 3000);
    } else if (k === "medal" || k === "shoes" || k === "watch" || k === "race_bib") {
      showToast("Distance running, 10K bib #517 and miles logged after 5.", 3200);
    } else if (k === "dumbbells") {
      showToast("Hex dumbbells under the desk, keeping fitness right beside the homelab.", 2800);
    } else if (k === "sketch_server") {
      triggerObjectAction("zimaboard");
    } else if (k === "sketch_palm") {
      triggerObjectAction("globe");
    } else if (k === "ringlight") {
      showToast("Creator tripod and ring light, filming tech and identity content after hours (@adriandior1).", 3400);
    }
  });

  window.addEventListener("keydown", (e) => {
    lastInputAt = performance.now();
    if (e.key === "Escape" && zoomed) {
      leaveMonitor();
    }
  });

  window.addEventListener("resize", () => {
    const nextDpr = pickDpr();
    if (nextDpr !== DPR) {
      DPR = nextDpr;
      renderer.setPixelRatio(DPR);
      stringGlowMat.uniforms.uDpr.value = DPR;
      zimaLedMat.uniforms.uDpr.value = DPR;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    applyRoomFov();
    if (zoomed) {
      const park = computeParkPose();
      camera.up.copy(UP_WORLD);
      camera.fov = park.fov;
      camera.updateProjectionMatrix();
      camera.position.copy(park.pos);
      camera.lookAt(park.look);
      camera.updateMatrixWorld(true);
      placeMonitorFrame();
    } else if (zoom) {
      zoom.fovTo = zoom.dir === "in" ? computeParkPose().fov : computeRoomFov();
    } else {
      updateProjectedHotspotButtons();
    }
    kick();
  });

  // =========================================================================
  // MAIN RENDER LOOP (Idles cleanly when live portfolio iframe is active!)
  // =========================================================================
  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const tStart = performance.now();
  let tPrev = tStart;
  let running = false;
  let firstPaint = true;
  let lastIdleRenderAt = 0;
  let lipCur = 0;
  const tmpLook = new THREE.Vector3();
  const tmpParallax = new THREE.Vector3();

  function kick() {
    if (!running) {
      running = true;
      tPrev = performance.now();
      window.requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    // Low-power 12 fps ambient tick when pointer is resting in chair view; instant full-rate 60-120 fps on any pointer/zoom activity!
    const lampSettling = Math.abs(lampTarget - lampCur) > 0.005;
    if (!firstPaint && !zoom && !zoomed && !lampSettling && now - lastInputAt > 1200) {
      const idleStepMs = lastInputAt < 0 ? 180 : 82;
      if (now - lastIdleRenderAt < idleStepMs) {
        window.requestAnimationFrame(tick);
        return;
      }
      lastIdleRenderAt = now;
    }

    const dt = Math.min(0.05, (now - tPrev) / 1000);
    tPrev = now;
    const elapsed = (now - tStart) / 1000;

    if (!prefersReducedMotion) {
      screenGlowMat.uniforms.uTime.value = elapsed;
      stringGlowMat.uniforms.uTime.value = elapsed;
      zimaLedMat.uniforms.uTime.value = elapsed;
      // Dark-mask blink: 0.0 reveals the crisp Cycles-baked amber cursor block, 0.96 masks it off
      cursorMat.opacity = Math.floor(elapsed * 1.9) % 2 === 0 ? 0.0 : 0.96;
    }

    lampCur += (lampTarget - lampCur) * Math.min(1, dt * 12);
    if (Math.abs(lampTarget - lampCur) < 0.002) lampCur = lampTarget;
    roomMat.uniforms.uLamp.value = lampCur;

    if (zoom) {
      let k = Math.min(1, (now - zoom.t0) / zoom.dur);
      let e = easeInOut(k);

      if (zoom.film) {
        const f = zoom.film;
        const fi = getFilmFrame(f);
        if (f.failed || (!f.seen && now - zoom.t0 > 850)) {
          zoom.film = null;
          zoom.t0 = now;
          k = 0;
          e = 0;
          try {
            f.v.pause();
          } catch (_) {}
        } else {
          const p = easeInOut((zoom.dir === "in" ? fi : PATH.frames - 1 - fi) / (PATH.frames - 1));
          e = zoom.dir === "in" ? p : 1 - p;
          k = f.seen && (f.v.ended || fi >= PATH.frames - 1) ? 1 : 0;
          if (f.seen) {
            setFilmVisible(f);
            const tf = PATH.t0 + (PATH.t1 - PATH.t0) * p;
            const th = THREE.MathUtils.lerp(
              Math.tan((zoom.fovFrom * D2R) / 2),
              Math.tan((zoom.fovTo * D2R) / 2),
              e
            );
            filmMat.uniforms.uScale.value.set((th * camera.aspect) / tf, th / tf);
          }
        }
      }

      camera.position.lerpVectors(zoom.from, zoom.to, e);
      camera.up.lerpVectors(zoom.upFrom, zoom.upTo, e).normalize();
      camera.fov =
        (2 *
          Math.atan(
            THREE.MathUtils.lerp(
              Math.tan((zoom.fovFrom * D2R) / 2),
              Math.tan((zoom.fovTo * D2R) / 2),
              e
            )
          )) /
        D2R;
      camera.updateProjectionMatrix();
      tmpLook.lerpVectors(zoom.fromLook, zoom.toLook, e);
      camera.lookAt(tmpLook);
      camera.updateMatrixWorld(true);

      const mix = THREE.MathUtils.smoothstep(e, 0.2, 0.85);
      roomMat.uniforms.uMixB.value = zoom.dir === "in" ? mix : 1 - mix;

      if (k >= 1) {
        const dir = zoom.dir;
        const endPos = zoom.to;
        const endFov = zoom.fovTo;
        if (zoom.film) {
          try {
            zoom.film.v.pause();
          } catch (_) {}
        }
        zoom = null;
        setFilmVisible(null);
        root.classList.remove("is-zooming");
        roomMat.uniforms.uMixB.value = dir === "in" ? 1 : 0;

        if (dir === "in") {
          zoomed = true;
          root.classList.add("is-zoomed");
          syncIndexCardAria();
          camera.up.copy(UP_WORLD);
          camera.fov = endFov;
          camera.updateProjectionMatrix();
          camera.position.copy(endPos);
          camera.lookAt(screenCenter);
          camera.updateMatrixWorld(true);
          placeMonitorFrame();
          revealLiveScreen();
        } else {
          camera.up.copy(camUpA);
          applyRoomFov();
          camera.position.copy(camPosA);
          camera.lookAt(lookTargetA);
          camera.updateMatrixWorld(true);
          updateProjectedHotspotButtons();
        }
      }
    } else if (!zoomed) {
      if (prefersReducedMotion) {
        tmpParallax.set(0, 0, 0);
      } else {
        tmpParallax.set(
          Math.sin(elapsed * 0.22) * 0.007 + mouseNorm.x * 0.025,
          Math.sin(elapsed * 0.17 + 1.2) * 0.005 + mouseNorm.y * 0.014,
          0
        );
      }
      camera.position.copy(camPosA).add(tmpParallax);
      camera.lookAt(lookTargetA);
      camera.updateMatrixWorld(true);
      updateProjectedHotspotButtons();
    }

    const isLiveScreen = zoomed && !zoom && screenFrameEl.classList.contains("is-live");
    cursorMesh.visible = !isLiveScreen;
    screenGlowMesh.visible = !isLiveScreen;
    lipCur += ((isLiveScreen ? 1 : 0) - lipCur) * Math.min(1, dt * 7);
    if (isLiveScreen && now - revealAt > 480) lipCur = 1;
    else if (!isLiveScreen && lipCur < 0.004) lipCur = 0;
    roomMat.uniforms.uLip.value = lipCur;

    renderer.render(scene, camera);

    if (firstPaint) {
      firstPaint = false;
      webglReady = true;
      root.classList.add("is-ready");
      if (loaderEl) loaderEl.classList.add("is-ready");
      window.setTimeout(() => {
        window.__roomReady = true;
      }, 300);
    }

    // Pause WebGL loop while visitor is actively browsing inside the monitor iframe
    if (isLiveScreen && now - revealAt > 650) {
      running = false;
      return;
    }

    window.requestAnimationFrame(tick);
  }

  if (typeof renderer.compileAsync === "function") {
    try {
      await renderer.compileAsync(scene, camera);
    } catch (_) {}
  }
  await yieldTask();
  kick();
}

initRoom().catch((err) => {
  console.error("[Adrian's Room] Failed to initialize:", err);
  const root = document.getElementById("room-root");
  if (root) root.classList.add("is-static-fallback", "is-ready");
  const loader = document.getElementById("room-loader");
  if (loader) loader.classList.add("is-ready");
});
