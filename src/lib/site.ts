/**
 * Canonical site URL resolution for static export builds on Cloudflare Pages
 * (`https://adrianwilliams.pages.dev`), with optional custom domain override.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://adrianwilliams.pages.dev"
).replace(/\/+$/, "");

export const OG_ROOM_IMAGE = "/room/og-studio-room.jpg";
