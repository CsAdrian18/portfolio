let globePreloadPromise: Promise<typeof import("./PaintedGlobe3D")> | null =
  null;
let texturePreloaded = false;

/**
 * Lazy-loads Three.js + PaintedGlobe3D chunk and warms the Natural Earth
 * equirectangular map image only when hovering/focusing or clicking the globe.
 */
export function preloadPaintedGlobe3D() {
  if (typeof window !== "undefined" && !texturePreloaded) {
    texturePreloaded = true;
    const img = new Image();
    img.src = "/scene/globe-map.webp";
  }
  if (!globePreloadPromise) {
    globePreloadPromise = import("./PaintedGlobe3D");
  }
  return globePreloadPromise;
}
