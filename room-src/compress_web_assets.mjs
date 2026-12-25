/**
 * Portfolio v8 ("Adrian's Room") — Phase B Web Asset Compressor
 * Converts raw Cycles PNG renders in room-src/build/ into compressed AVIF, WebP, and MozJPEG
 * fallbacks in public/room/, generates the instant loading poster frame, copies Draco room.glb
 * & room.json, and verifies the < 3 MB desktop first-load budget.
 *
 * Usage:
 *   node room-src/compress_web_assets.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILD_DIR = path.join(__dirname, "build");
const PUB_ROOM = path.resolve(__dirname, "..", "public", "room");

fs.mkdirSync(PUB_ROOM, { recursive: true });

const fmtKB = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

async function compressTriplet(srcPng, baseName, opts = {}) {
  const avifQ = opts.avifQuality ?? 62;
  const webpQ = opts.webpQuality ?? 80;
  const jpgQ = opts.jpgQuality ?? 82;

  const basePipe = () => {
    let p = sharp(srcPng);
    if (opts.extract) p = p.extract(opts.extract);
    if (opts.resize) p = p.resize(opts.resize.w, opts.resize.h, { fit: "cover" });
    return p;
  };

  const avifPath = path.join(PUB_ROOM, `${baseName}.avif`);
  const webpPath = path.join(PUB_ROOM, `${baseName}.webp`);
  const jpgPath = path.join(PUB_ROOM, `${baseName}.jpg`);

  await Promise.all([
    basePipe().avif({ quality: avifQ, effort: 6 }).toFile(avifPath),
    basePipe().webp({ quality: webpQ, effort: 6 }).toFile(webpPath),
    basePipe().jpeg({ quality: jpgQ, mozjpeg: true }).toFile(jpgPath),
  ]);

  const sizes = {
    avif: fs.statSync(avifPath).size,
    webp: fs.statSync(webpPath).size,
    jpg: fs.statSync(jpgPath).size,
  };
  console.log(
    `[compressed] ${baseName.padEnd(10)} -> AVIF: ${fmtKB(sizes.avif).padStart(9)} | WebP: ${fmtKB(sizes.webp).padStart(9)} | JPG: ${fmtKB(sizes.jpg).padStart(9)}`
  );
  return sizes;
}

async function main() {
  for (const reqFile of ["projA.png", "projB.png", "projA_off.png", "room.glb", "room.json"]) {
    const p = path.join(BUILD_DIR, reqFile);
    if (!fs.existsSync(p)) {
      throw new Error(`Missing required build output: ${p}`);
    }
  }

  // Copy Draco room.glb & room.json
  const glbSrc = path.join(BUILD_DIR, "room.glb");
  const jsonSrc = path.join(BUILD_DIR, "room.json");
  const glbDst = path.join(PUB_ROOM, "room.glb");
  const jsonDst = path.join(PUB_ROOM, "room.json");
  fs.copyFileSync(glbSrc, glbDst);
  fs.copyFileSync(jsonSrc, jsonDst);

  const glbBytes = fs.statSync(glbDst).size;
  const jsonBytes = fs.statSync(jsonDst).size;
  console.log(`[copied]     room.glb   -> ${fmtKB(glbBytes)} (target < 500 KB)`);
  console.log(`[copied]     room.json  -> ${fmtKB(jsonBytes)}`);

  if (glbBytes > 500 * 1024) {
    throw new Error(`room.glb exceeds 500 KB target (${fmtKB(glbBytes)})!`);
  }

  // Compress projA (chair view), projB (screen close-up), projA_off (lamp off)
  const sA = await compressTriplet(path.join(BUILD_DIR, "projA.png"), "projA", {
    avifQuality: 64,
    webpQuality: 82,
    jpgQuality: 84,
  });
  const sB = await compressTriplet(path.join(BUILD_DIR, "projB.png"), "projB", {
    avifQuality: 64,
    webpQuality: 82,
    jpgQuality: 84,
  });
  const sOff = await compressTriplet(path.join(BUILD_DIR, "projA_off.png"), "projA_off", {
    avifQuality: 60,
    webpQuality: 78,
    jpgQuality: 80,
  });

  // Poster frame (16:9 1600x900 crop from f000.png or projA.png matching initial desktop chair view)
  const f000 = path.join(BUILD_DIR, "path", "f000.png");
  const posterSrc = fs.existsSync(f000) ? f000 : path.join(BUILD_DIR, "projA.png");
  const metaImg = await sharp(posterSrc).metadata();
  const pw = metaImg.width;
  const ph = Math.round((pw * 9) / 16);
  const topCrop = Math.max(0, Math.round((metaImg.height - ph) / 2));
  const sPoster = await compressTriplet(posterSrc, "poster", {
    extract: { left: 0, top: topCrop, width: pw, height: ph },
    resize: { w: 1600, h: 900 },
    avifQuality: 56,
    webpQuality: 76,
    jpgQuality: 78,
  });

  // Calculate Desktop First-Load Payload (poster + room.json + room.glb + projA; projB/projA_off/videos stream lazily!)
  const firstLoadAvif = jsonBytes + glbBytes + sPoster.avif + sA.avif;
  const firstLoadWebp = jsonBytes + glbBytes + sPoster.webp + sA.webp;
  const firstLoadJpg = jsonBytes + glbBytes + sPoster.jpg + sA.jpg;

  console.log("\n--- Desktop First-Load Asset Budget (target < 3 MB) ---");
  console.log(`Modern (AVIF + Draco GLB + JSON): ${fmtKB(firstLoadAvif)} (${(firstLoadAvif / (1024 * 1024)).toFixed(2)} MB)`);
  console.log(`WebP   (WebP + Draco GLB + JSON): ${fmtKB(firstLoadWebp)} (${(firstLoadWebp / (1024 * 1024)).toFixed(2)} MB)`);
  console.log(`Fallback (JPG + Draco GLB + JSON): ${fmtKB(firstLoadJpg)} (${(firstLoadJpg / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
