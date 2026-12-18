# Adrian Williams — "Desk, After Hours" (Desk v3)

An illustrated, interactive 11pm night-desk portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Cobe** (lazy-loaded 3D dot-matrix WebGL globe), configured as a static export (`out/`) for **Cloudflare Pages**.

---

## Architecture (Desk v3)

1. **Painted Gouache Scene (`public/scene/`):**
   - `desk-on.{avif,webp,png}` (`1200w`, `1800w`, `2400w`) — priority-loaded Lamp-ON painted 16:9 workspace.
   - `desk-off.{avif,webp,png}` (`1200w`, `1800w`, `2400w`) — pixel-aligned Lamp-OFF night-mode render stacked above with a `400ms` crossfade.
   - `portrait.{avif,webp,png}` — painted gouache portrait framed on the back wall.
2. **Code-Only Interaction Layer (`src/components/DeskScene.tsx`):**
   - Accessible `%`-positioned `<button>` hotspots (`>= 44px`) over all 9 desk items + the desk lamp switch.
   - Soft radial tungsten light mask (`mix-blend-mode: soft-light`, `#E8A951`) tracking the hovered item.
   - Live region-clipped overlays: perspective-matched `$ build --after-5` terminal on the laptop screen, periodic blink on Tolu's pixel face, subtle CSS mug steam, and a rain-streaks `<canvas>` clipped strictly to the night window glass.
3. **Interactive 3D Globe (`src/components/CobeGlobeCanvas.tsx`, `src/data/places.ts`):**
   - 7 sequenced stops (`Panama`, `Germany`, `Nigeria`, `Saudi Arabia`, `Spain`, `Tallahassee, FL`, `What's next`) connected by subdivided great-circle surface arcs.
4. **Quiet Editorial Sections (`src/components/AfterHoursPortfolio.tsx`):**
   - Conversational intro with custom inline drawings + real photo polaroid (`/assets/headshot.jpg`).
   - Draggable polaroid, sticker, and notebook project cards (`src/components/ProjectsWorkbench.tsx`).
   - Clean two-column divider-based resume layout (no card boxes).

---

## Remaining TODOs to Fill

1. **Visited Countries (`30+`):** Add `{ name, lat, lng, type: "visited" }` entries under `// TODO(Adrian): add visited countries` in [`src/data/places.ts`](src/data/places.ts).
2. **Full-Res Headshot:** Replace `public/assets/headshot.jpg` (currently `100×100`) with a higher-resolution copy when convenient.
3. **Contact Links:** Fill `"[EMAIL]"`, `"[LINKEDIN_URL]"`, and `"[PERSONAL_IG]"` in [`src/content/portfolio.ts`](src/content/portfolio.ts) (hidden automatically until filled).
4. **Resume PDF:** Drop `public/assets/resume.pdf` and set `resumePdfPath: "/assets/resume.pdf"` in [`src/content/portfolio.ts`](src/content/portfolio.ts).

---

## Local Development & Static Export

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export -> ./out
```
