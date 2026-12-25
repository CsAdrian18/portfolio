# Adrian Williams · 3D Studio Room (`/`) & Desktop Portfolio (`/desktop`)

Personal portfolio built with **Next.js (App Router, Static Export)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Three.js**:

- **`/` (3D Studio Room Homepage):** Real **Blender 5.x Cycles** 3D after-hours studio room using two-viewpoint camera projection (`projA` chair view, `projB` monitor close-up, `projA_off` lamp-off state), a Draco-compressed depth proxy mesh (`room.glb`), a 48-frame native push-in/push-out film, live 3D-registered atmosphere layers (monitor screen glow, blinking terminal cursor, ZimaBoard LED blink, string lights, and handwritten bezel sticky notes), a taped paper `"In a hurry?"` index card, automatic room-still fallback if 3D cannot load, and personalized `/room/hi/<company>` greeting links. Clicking the ultrawide monitor pushes in and loads the live desktop portfolio inside the 4 projected screen corners (`/desktop?embedded=1&section=projects`).
- **`/desktop` (Studio Desktop & Projects):** Interactive computer desktop (`MonitorDesktop`) with custom object icons, draggable and stackable windows (`#projects`, `#sentinel-id`, `#majorhub`, `#tolu`, `#homelab`, `#willtech`, `#ba5`, `#about`, `#contact`, `#notes`, `#trash`), a single bottom taskbar, mobile home-screen grid, 3D Natural Earth globe (`#travel`), and semantic one-page `Resume view` (`#resume`). Legacy `/room` redirects to `/` and legacy `/#...` links forward to `/desktop#...`.

---

## Local Development & Static Export

```bash
npm install
npm run dev      # http://localhost:3000  (desktop at http://localhost:3000/desktop)
npm run build    # static export -> ./out
```

---

## How to Rebuild the 3D Room (`room-src/`)

The entire 3D studio scene is generated procedurally from Python code in [`room-src/build_room.py`](room-src/build_room.py) (no `.blend` file required). Raw render outputs are written to `room-src/build/` (gitignored); only the compressed web assets in `public/room/` are committed.

Requires **Blender 5.x** (headless CPU Cycles with OpenImageDenoise), **Python 3** (`imageio`, `imageio-ffmpeg` or `ffmpeg`), and **Node.js** (`sharp`):

### 1. Render a quick chair-view preview (`MODE=preview`)

```powershell
$env:MODE = "preview"
blender --background --factory-startup --python room-src/build_room.py
# Writes room-src/build/01-chair-preview.png
```

### 2. Render final projection stills, `room.json` & Draco `room.glb` (`MODE=final`)

```powershell
$env:MODE = "final"
$env:RES_A = "2200"
$env:RES_B = "1920"
$env:SPP = "96"
blender --background --factory-startup --python room-src/build_room.py
# Writes projA.png, projB.png, projA_off.png, room.json, and Draco-compressed room.glb
```

### 3. Render the 48-frame push-in path (`MODE=path`)

```powershell
$env:MODE = "path"
$env:FRAMES = "48"
$env:PATH_RES = "1080"
$env:PATH_SPP = "38"
blender --background --factory-startup --python room-src/build_room.py
# Writes room-src/build/path/f000.png .. f047.png
```

### 4. Encode push-in/push-out videos & compress web textures

```powershell
python room-src/encode_push_video.py
node room-src/compress_web_assets.mjs
```

This outputs `push-in.{mp4,webm}`, `push-out.{mp4,webm}`, `{projA,projB,projA_off,poster}.{avif,webp,jpg}`, `room.glb`, and `room.json` into `public/room/`.

---

## How to Add a `/room/hi/<company>` Personal Greeting Link

Personal company greeting links display a handwritten sticky note on the bottom-right monitor bezel (for example, `"Hi, Acme 👋"` at `/room/hi/acme`).

1. Open [`public/room/companies.json`](public/room/companies.json).
2. Add a lowercase URL slug key with the company's display name, greeting text, and default monitor section (`"projects"`, `"homelab"`, `"tolu"`, `"travel"`, `"about"`, `"ba5"`, or `"contact"`):

```json
{
  "acme": {
    "name": "Acme",
    "greeting": "Hi, Acme 👋",
    "section": "projects"
  },
  "yourcompany": {
    "name": "YourCompany",
    "greeting": "Hi, YourCompany 👋",
    "section": "projects"
  }
}
```

3. Run `npm run build` (or push to deploy). [`src/app/room/hi/[company]/page.tsx`](src/app/room/hi/%5Bcompany%5D/page.tsx) reads `public/room/companies.json` via `generateStaticParams()` to prerender static HTML for every listed slug, and [`vercel.json`](vercel.json) also rewrites unlisted `/room/hi/<slug>` paths on Vercel to `/room` with an automatic title-cased greeting fallback.

---

## Resume PDF

The public résumé PDF is stored at [`public/resume/Adrian_Williams_Resume.pdf`](public/resume/Adrian_Williams_Resume.pdf) and linked from the **"Résumé"** button on the `"In a hurry?"` index card on `/room` (opens in a new tab).

---

## Project Technical Notes (Implementation Identifiers)

Low-level function names, test names, and API routes referenced by the portfolio write-ups (kept here so the UI prose stays readable):

- **Sentinel ID (`CsAdrian18/sentinel-id`):**
  - Microsoft Graph Identity Protection endpoints: `/identityProtection/riskyUsers` and `/identityProtection/riskySignIns` (`IdentityRiskyUser.Read.All`), which require Entra ID P2.
  - Non-P2 license error handling: `_fetch_identity_protection` catches Microsoft Graph HTTP `403`/`400` (`GraphClientError`), marks Identity Protection unavailable, and records Check 4 in `skipped_checks`, verified by `test_check_4_skips_gracefully_without_p2_license`.
  - Outgoing LLM payload redaction: `PIIRedactor` replaces structured and free-text identifiers with salted HMAC-SHA256 tokens, verified by `test_ai_payload_contains_zero_raw_pii`.
- **BA5 (`builtafter5studio.com`):**
  - Static generator and catalog routes: custom Node.js `build.js` compiling HTML templates and Markdown entries (including `/drop-01`), with Cloudflare Pages Functions endpoints (`/api/waitlist` and `/api/notify`) backed by D1 and Turnstile.
  - Homepage garment turntable decoding: `app.js` renders a static `<img>` side poster per garment at rest and scrubs 26-to-28-frame transparent WebP sequences on `<canvas>`, running `img.decode()` asynchronously in two-frame chunks after idle or first pointer contact (and respecting `prefers-reduced-motion`).

---

## Credits

- **3D Room Projection Technique:** Inspired by [**kayzee-xp**](https://github.com/lefotugrapher/kayzee-xp) by **Kshitiz "Kayzee" Mittal**, who generously open-sourced the two-viewpoint Blender camera projection + push-in film approach and invited others to build their own versions. All 3D room geometry, procedural materials, Cycles renders, WebGL shaders, UI, and portfolio content in this repository were created from scratch for Adrian Williams.
- **3D Globe Basemap:** Generated from public-domain **Natural Earth** 50m vector data.
