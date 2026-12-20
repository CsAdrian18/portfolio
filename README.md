# Adrian Williams — "The Whole Site IS the Desk" (Desk v6)

A full-screen interactive painted-desk portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Three.js** (lazy-loaded Natural Earth painted 3D globe), configured as a static export (`out/`) for **Cloudflare Pages**.

---

## Architecture (Desk v6)

0. **Signature Pull-Chain Intro (`src/components/PullChainIntro.tsx`):**
   - Opens in a dark studio (`desk-night-off` at `~8%` brightness as LCP while preloading `desk-night-on`) with an SVG beaded brass pull-chain and `"pull me"` serif paper tag (`<button aria-label="Turn on the lamp">`), keeping `Adrian Williams` (top-left) and `Resume view` (top-right) always clickable.
   - Dragging past `~120px` (with Hooke spring resistance `k=180, c=14`) clicks, vibrates on mobile, bounces elastically (`0.6s`), retracts (`0.4s`), and radiates a `900ms` `power3.out` warm glow from the lamp shade before starting the alive layers and focusing the first desk item. Skips automatically on repeat visits in the same session, deep links (`#projects`, etc.), and `Resume view`.
1. **High-Res 4000w Gouache Desk Paintings (`public/scene/`):**
   - `desk-night-on-{1600,2600,4000}.{avif,webp}` — priority loads `2600w` (`1600w` on mobile) first for `< 2.5s` LCP, upgrading seamlessly to `4000w` only when zooming into an object.
   - `desk-night-off-{1600,2600,4000}.{avif,webp}` — pixel-aligned Lamp-OFF night state.
   - `desk-day-{1600,2600,4000}.{avif,webp}` — pixel-aligned `9–5` sunlit state with moving dappled leaf shadows.
   - `globe-map.webp` — equirectangular vintage gouache globe map generated from public-domain **Natural Earth** 50m vector data.
2. **Live Studio Overlays (`src/components/LiveDeskOverlays.tsx`, `src/components/AmbientSoundEngine.ts`):**
   - Calm live HTML desktop on the 34" ultrawide monitor (`$ build --after-5` terminal, scrolling code editor, live local clock), active pour-over coffee drips & rising carafe level, kettle & mug steam, blinking cursor-tracking Tolu Pi face (`"hey?"` bubble), irregular ZimaBoard disk/LAN LEDs, gentle plant sway, night window rain + switching apartment windows, and optional Web Audio ambient sound (off by default). Automatically pauses when tab is hidden or `prefers-reduced-motion` is active.
3. **11 Zoom-Into-Object Doors & Deep Links (`src/components/FullScreenDeskApp.tsx`, `src/components/ZoomedScenePanels.tsx`):**
   - `#projects` (34" ultrawide monitor mini-desktop with all 7 project windows), `#homelab` (ZimaBoard + talking Tolu Pi + hardware spec tag), `#majorhub` (real swipeable MajorHub iOS screens on the desk phone), `#experience` (ID badge back card), `#credentials` (wall diploma & cert frames), `#notes` (page-turning spiral notebook), `#travel` (3D Natural Earth painted globe + grouped List view), `#ba5` (hoodie), `#content` (TikTok camera), `#contact` (yellow sticky-note card), `#about` (pour-over coffee setup).
4. **Mobile Pan + Bottom Sheets & One-Page Resume View (`src/components/ResumeView.tsx`):**
   - Mobile starts zoomed on the center of the desk with horizontal swipe panning and bottom-sheet cards (`>= 44px` tap targets).
   - Always-in-DOM semantic HTML `Resume view` (`#resume`) for recruiters, screen readers, and SEO.

---

## Remaining TODOs to Fill

1. **Resume PDF:** Drop `public/assets/resume.pdf` and set `resumePdfPath: "/assets/resume.pdf"` in [`src/content/portfolio.ts`](src/content/portfolio.ts).
2. **Contact Links:** Fill `"[EMAIL]"`, `"[LINKEDIN_URL]"`, and `"[PERSONAL_IG]"` in [`src/content/portfolio.ts`](src/content/portfolio.ts) (hidden automatically until filled).
3. **Custom Globe Lines:** Fill `// TODO(Adrian): write your own line` per lived stop in [`src/content/portfolio.ts`](src/content/portfolio.ts).
4. **More Places (`30+`):** Add remaining visited countries/cities under `// TODO(Adrian): more places` in [`src/data/places.ts`](src/data/places.ts).

---

## Local Development & Static Export

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export -> ./out
```
