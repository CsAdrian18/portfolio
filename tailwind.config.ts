import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/content/**/*.{json,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        night: "#0E131F",
        nightSurface: "#151C2C",
        nightCard: "#1B2438",
        nightBorder: "#2A3550",
        walnut: "#2C201A",
        walnutLight: "#3E2D24",
        cream: "#F6EFE2",
        creamMuted: "#C8BEA8",
        amber: "#F5B857",
        amberBright: "#FFD485",
        amberDeep: "#C9832B",
        terracotta: "#D96B43",
        sage: "#7FB088",
        paperStock: "#F7F1E3",
        stickyStock: "#F6DF96",
        ink: "#171A21",
        inkMuted: "#4A4E5A",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        polaroid: "0 14px 32px -8px rgba(5, 8, 15, 0.65), 0 2px 6px rgba(5, 8, 15, 0.45)",
        polaroidLift: "0 24px 48px -10px rgba(5, 8, 15, 0.8), 0 0 24px rgba(245, 184, 87, 0.22)",
        sticker: "0 10px 24px -6px rgba(5, 8, 15, 0.6)",
        lampGlow: "0 0 36px rgba(245, 184, 87, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
