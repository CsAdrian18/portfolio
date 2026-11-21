# Adrian Williams — Issue 001 (Editorial Portfolio)

> *"Identity, AI, and a little taste."*

An editorial, magazine-style personal portfolio for **Adrian Williams** (Technical Support Analyst in Identity & Access at the City of Tallahassee, Florida State University B.S. Cyber Criminology on the Computer Science track, ISC2 Certified in Cybersecurity, Third Culture Kid, and AI builder).

Designed to read like a physical print monograph and broadsheet newspaper:
- **Desktop (`lg` and up):** Scrolls **horizontally** through 8 full-height magazine spreads with smooth CSS scroll-snapping, mouse-wheel-to-horizontal translation, trackpad horizontal gestures, `←` / `→` keyboard arrow navigation, and a bottom reading progress indicator.
- **Mobile & Tablet:** Gracefully falls back to a crisp vertical editorial stack.
- **Single-File Content Management:** Every headline, paragraph, project card, credential, gallery caption, and link lives in [`src/content/portfolio.json`](src/content/portfolio.json) so you can update text or replace `[PLACEHOLDER]` items without touching layout code.

---

## Spreads (In Order)

1. **No. 00 — Cover:** Name, tagline (*"Identity, AI, and a little taste."*), `Issue 001`, editorial portrait plate `[PHOTO]`, digest highlights, and quick links.
2. **No. 01 — About:** 9-to-5 in enterprise identity + building AI tools after hours, FSU Cyber Criminology (CS track), and a **Third Culture Kid** passport box (Panama, Germany, Nigeria, Saudi Arabia, Spain).
3. **No. 02 — Work:** City of Tallahassee Identity & Access dossier — accurately detailing Vendor Account Provisioning Ownership, Entra ID & Active Directory Groups and Access, Conditional Access & MFA Troubleshooting, Compromised-Account Response, and Microsoft 365 Administration.
4. **No. 03 — Projects (*"Built to make a difference"*):**
   - **Sentinel ID:** AI identity security auditor for Entra ID (`Python`, `Microsoft Graph`, `Streamlit`), demo mode, read-only architecture, approval-gated fixes.
   - **MajorHub:** iOS app to compare college majors & schools using U.S. Dept. of Education data (`React Native`, `Expo`, `Supabase`).
   - **Tolu:** Local, offline AI voice assistant on a Raspberry Pi (`Python`, `Ollama`, `Whisper`, `Piper`).
   - **Willtech:** Website rebuild for a study-in-Germany consultancy (`Next.js`).
5. **No. 04 — Content:** TikTok tech content (`@adriandior1`), editorial blurb, embed/link slot `[LINK]`, and featured dispatches.
6. **No. 05 — Certificates:** Horizontal interactive carousel of credential cards (`ISC2 Certified in Cybersecurity (CC)`, FSU B.S. degree, and a customizable slot for future certifications) `[CERT IMAGES]`.
7. **No. 06 — Gallery:** Contact-sheet photo spread with magazine figure numbers and captions `[PHOTOS]`.
8. **No. 07 — Contact & Colophon:** Direct email (`csadrian30@gmail.com`), LinkedIn `[LINK]`, GitHub (`github.com/CsAdrian18`), Resume download `[RESUME PDF]`, and publication colophon.

---

## How to Edit Content (No Layout Code Required)

All text, links, tags, and image paths live in one file:

```
src/content/portfolio.json
```

### Replacing Placeholders (`[PHOTO]`, `[LINK]`, `[CERT IMAGES]`, `[RESUME PDF]`)

1. **Portrait & Gallery Photos (`[PHOTO]`, `[PHOTOS]`):**
   - Drop your image files into `public/images/` (for example, `public/images/portrait.jpg`).
   - Open `src/content/portfolio.json` and update `cover.portrait.src` or the items inside `gallery.items`.
2. **Project & Social Links (`[LINK]`):**
   - In `src/content/portfolio.json`, search for `"[LINK]"` and replace with your live URLs (e.g., specific GitHub repo URLs, your LinkedIn profile URL, or a featured TikTok video link).
3. **Certificates (`[CERT IMAGES]`):**
   - Place certificate badges or scans in `public/images/certs/` and update `certificates.items` in `src/content/portfolio.json`.
   - To add a new certification (or mark Security+ as "In Progress" when ready), edit the third item in `certificates.items` or append a new object to that array.
4. **Resume (`[RESUME PDF]`):**
   - Place your resume PDF at `public/resume.pdf`.
   - In `src/content/portfolio.json`, change `contact.resumeUrl` from `"[RESUME PDF]"` to `"/resume.pdf"`.

---

## Running Locally

### Prerequisites
- Node.js `18.18+` (or `20+` / `22+` / `24+`)
- `npm`

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building Static Export (`out/`)

This site is configured with `output: "export"` in `next.config.ts` for zero-server static hosting:

```bash
npm run build
```

The static production bundle is emitted to the `out/` directory.

---

## Deploying to Vercel

1. Push your repository to GitHub (`https://github.com/CsAdrian18/portfolio`).
2. Go to [vercel.com/new](https://vercel.com/new) and import `CsAdrian18/portfolio`.
3. Vercel automatically detects **Next.js**. Keep the default settings:
   - **Framework Preset:** Next.js
   - **Build Command:** `next build`
   - **Output Directory:** *(Leave default; Next.js static export is handled automatically by Vercel)*
4. Click **Deploy**. Every future `git push` to `main` will trigger an automatic production deployment.
