/**
 * Canonical site URL resolution for static export builds across Vercel,
 * Cloudflare Pages, or custom domain overrides.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "") ||
  process.env.CF_PAGES_URL ||
  "https://portfolio.pages.dev"
).replace(/\/+$/, "");

export const OG_ROOM_IMAGE = "/room/og-studio-room.jpg";
