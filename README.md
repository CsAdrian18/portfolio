# Adrian Williams — "Desk, After Hours" (Desk v5)

An illustrated, interactive studio-desk portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Three.js** (lazy-loaded painted Natural Earth 3D globe), configured as a static export (`out/`) for **Cloudflare Pages**.

---

## Architecture (Desk v5)

1. **Painted Gouache Tech × Nature Scene (`public/scene/`):**
   - `desk-night-on-{1200,1800,2400}.{avif,webp,png}` — priority-loaded After 5 Lamp-ON painted 16:9 workspace.
   - `desk-night-off-{1200,1800,2400}.{avif,webp,png}` — pixel-aligned After 5 Lamp-OFF render.
   - `desk-day-{1200,1800,2400}.{avif,webp,png}` — pixel-aligned 9–5 sunlit render with dappled leaf shadows.
   - `globe-map.webp` — equirectangular vintage gouache globe map generated from public-domain **Natural Earth** 50m vector data (`world-atlas`).
2. **Code Interaction Layer & Desk-to-Globe Zoom (`src/components/DeskScene.tsx`):**
   - Accessible `%`-positioned `<button>` hotspots (`>= 44px`) over all 9 desk items + the desk lamp switch, plus `After 5 / 9–5` lighting toggle.
   - Clicking the painted desk globe scales the painting toward the globe (`~600ms`), crossfades into the 3D globe at the exact spot, and expands to full view (`Back to desk` or `Esc` reverses it). Three.js is lazy-loaded on demand and preloaded on hover/focus of the globe hotspot.
   - Live region-clipped overlays: perspective-matched `$ build --after-5` terminal on the curved monitor, periodic blink on Tolu's pixel face, subtle CSS mug steam, and a rain-streaks `<canvas>` clipped strictly to the night window glass.
3. **Painted 3D Globe & All-Places List (`src/components/PaintedGlobe3D.tsx`, `src/components/PlacesListView.tsx`, `src/data/places.ts`):**
   - Warm amber lived pins with site-serif labels, ordered great-circle surface route line, lighter-tinted visited country shapes, and tiny cream visited-city dots with hover/tap tooltips.
   - `"Globe / List"` toggle next to `"5 countries lived · 30+ visited"`, grouping places by country and US state.
4. **Quiet Editorial Sections (`src/components/AfterHoursPortfolio.tsx`, `src/components/ProjectsWorkbench.tsx`):**
   - Text-only conversational intro with custom inline drawings (intentional editorial text layout).
   - Draggable polaroid, sticker, and notebook project cards.
   - Clean two-column divider-based resume layout (no card boxes).

---

## Remaining TODOs to Fill

1. **Custom Story Lines:** Fill `// TODO(Adrian): write your own line` per stop in [`src/content/portfolio.ts`](src/content/portfolio.ts).
2. **More Places (`30+`):** Add remaining visited countries/cities under `// TODO(Adrian): more places` in [`src/data/places.ts`](src/data/places.ts).
3. **Contact Links:** Fill `"[EMAIL]"`, `"[LINKEDIN_URL]"`, and `"[PERSONAL_IG]"` in [`src/content/portfolio.ts`](src/content/portfolio.ts) (hidden automatically until filled).
4. **Resume PDF:** Drop `public/assets/resume.pdf` and set `resumePdfPath: "/assets/resume.pdf"` in [`src/content/portfolio.ts`](src/content/portfolio.ts).

---

## Local Development & Static Export

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export -> ./out
```
