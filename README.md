# Adrian Williams — Interactive Studio Room (`/room`) & Desk Portfolio (`/`)

Personal portfolio built with **Next.js (App Router, Static Export)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Three.js**:

- **`/room` (Portfolio v8 — "Adrian's Room"):** Real **Blender 5.x Cycles** 3D after-hours studio room using two-viewpoint camera projection (`projA` chair view, `projB` monitor close-up, `projA_off` lamp-off state), a Draco-compressed depth proxy mesh (`room.glb`), a 48-frame native push-in/push-out film, live 3D-registered atmosphere layers (monitor screen glow, blinking terminal cursor, mug steam, ZimaBoard LED blink, string lights, and handwritten bezel sticky notes), an always-visible `"In a hurry?"` recruiter panel, and personalized `/room/hi/<company>` greeting links. Clicking the ultrawide monitor pushes in and loads the live portfolio inside the 4 projected screen corners (`/?embedded=1`).
- **`/` (Painted Desk Portfolio):** Full-screen interactive desk experience with 11 zoom-into-object sections (`#projects`, `#homelab`, `#majorhub`, `#experience`, `#credentials`, `#notes`, `#travel` 3D Natural Earth globe, `#ba5`, `#content`, `#contact`, `#about`) and a semantic one-page `Resume view` (`#resume`).

---

## Local Development & Static Export

```bash
npm install
npm run dev      # http://localhost:3000  (room at http://localhost:3000/room)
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

The public résumé PDF is stored at [`public/resume/Adrian_Williams_Resume.pdf`](public/resume/Adrian_Williams_Resume.pdf) and linked from the **"Résumé (PDF)"** button in the `"In a hurry?"` recruiter panel on `/room` (opens in a new tab).

---

## Credits

- **3D Room Projection Technique:** Inspired by [**kayzee-xp**](https://github.com/lefotugrapher/kayzee-xp) by **Kshitiz "Kayzee" Mittal**, who generously open-sourced the two-viewpoint Blender camera projection + push-in film approach and invited others to build their own versions. All 3D room geometry, procedural materials, Cycles renders, WebGL shaders, UI, and portfolio content in this repository were created from scratch for Adrian Williams.
- **3D Globe Basemap:** Generated from public-domain **Natural Earth** 50m vector data.
