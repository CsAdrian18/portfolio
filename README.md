# Adrian Williams — "Desk, After Hours" Portfolio

An illustrated, interactive night-desk portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**, configured as a zero-server static export (`out/`) ready for **Cloudflare Pages**.

Study notes on the visual and interaction references live in [`docs/reference-notes.md`](docs/reference-notes.md).

---

## Concept — "Adrian's desk, after hours"

The homepage opens on a single hand-crafted night scene: warm architect desk lamp, dark room, rain-speckled window overlooking city lights, and 8 interactive objects on the desk:

- **Laptop** → Projects workbench
- **Raspberry Pi (with glowing pixel face)** → Tolu / Pocket AI
- **Small home-server box** → Homelab
- **Phone** → MajorHub (iOS)
- **Hoodie on the chair** → Built After 5 (`builtafter5studio.com`)
- **Spiral notebook** → Writing / Field Notes
- **Globe** → Person of the World (interactive route map & timeline)
- **Sticky note & mug** → Contact

Hovering or keyboard-tabbing across any object shifts the warm lamp cone toward it and reveals a floating callout + live terminal whisper. On mobile viewports, the scene becomes a readable vertical tappable illustrated stack. An always-visible plain-text navigation bar sits at the top for recruiters and keyboard users.

---

## Single-File Content & Placeholders

All text, project cards, skills, journey stops, and placeholder tokens live in:

```
src/content/portfolio.ts
```

### Placeholders Ready for Your Final Details

Search `src/content/portfolio.ts` for these tokens when you are ready to swap them in:
- `[EMAIL]` — public contact email
- `[LINKEDIN_URL]` — LinkedIn profile URL
- `[TIKTOK_HANDLE]` — TikTok handle
- `[PERSONAL_IG]` — personal Instagram handle (`@builtafter5.studio` is already wired)
- `[HEADSHOT / photo for avatar]` — drop your image/avatar render in `public/assets/`
- `[RESUME_PDF]` — drop your resume PDF at `public/assets/resume.pdf` and set `resumePdfPath: "/assets/resume.pdf"`
- `[DOMAIN]` — custom domain to attach on Cloudflare Pages (`*.pages.dev` works out of the box)

---

## Local Development & Static Build

```bash
# Install dependencies
npm install

# Run local dev server at http://localhost:3000
npm run dev

# Build static export into ./out
npm run build
```

---

## Deploying to Cloudflare Pages

1. Connect the `CsAdrian18/portfolio` GitHub repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Use these build settings:
   - **Framework preset:** Next.js (Static HTML Export)
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
3. Attach your custom `[DOMAIN]` under the Pages project's **Custom domains** tab once approved.
