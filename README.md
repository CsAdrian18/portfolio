# Adrian Williams — "Desk, After Hours" (Desk v2)

An illustrated, cinematic late-night portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Cobe** (lazy-loaded 3D dot-matrix WebGL globe), configured as a static export (`out/`) for **Cloudflare Pages**.

Study notes on the visual and interaction references live in [`docs/reference-notes.md`](docs/reference-notes.md).

---

## What's on the 11pm Desk

- **Volumetric tungsten architect lamp** — casts a soft, feathered amber light cone with drifting dust particles and warm-to-cool room falloff; click the lamp shade to switch the room into dark night mode (leaving only screens, city lights, and the crescent moon lit).
- **Black heavyweight BA5 hoodie** → Built After 5 (`Drop 01 · coming 2027`, `builtafter5studio.com`)
- **ZimaBoard home server (`homelab`)** → Homelab
- **Laptop (`$ build --after-5`)** → Projects workbench
- **Tolu (Raspberry Pi with blinking face & `"hey tolu?"` bubble)** → Tolu / Pocket AI
- **Phone** → MajorHub (iOS)
- **Spiral notebook** → Writing / Field Notes
- **Globe** → Interactive 3D dot-matrix globe (`5 countries lived · 30+ visited`)
- **Sticky note & steaming mug** → Contact
- **Mini-tripod action camera** → TikTok (`@adriandior1`)

---

## Editable Content & TODOs

1. **Copy, projects, skills & contact placeholders:** [`src/content/portfolio.ts`](src/content/portfolio.ts)
   - `[EMAIL]` — public contact email
   - `[LINKEDIN_URL]` — LinkedIn URL
   - `[PERSONAL_IG]` — personal Instagram handle
   - `[RESUME_PDF]` — drop PDF at `public/assets/resume.pdf` and set `resumePdfPath: "/assets/resume.pdf"`
   - *(Any placeholder still wrapped in `[...]` is automatically hidden on the live site so brackets never appear.)*
2. **Headshot photo:** drop `/public/assets/headshot.jpg` and the polaroid in the Hello section switches to it automatically.
3. **Visited countries on the 3D globe:** [`src/data/places.ts`](src/data/places.ts) — fill in the `// TODO(Adrian): add visited countries` entries (`type: "visited"`).

---

## Local Development & Build

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export -> ./out
```
