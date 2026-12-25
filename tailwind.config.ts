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
        night: "#0B101B",
        nightSurface: "#121929",
        nightCard: "#182136",
        nightBorder: "#232F47",
        cream: "#F4EDE0",
        creamMuted: "#B7AE9E",
        amber: "#E8A951",
        amberBright: "#F3C378",
        sage: "#7DA986",
        paperStock: "#F5EFE2",
        stickyStock: "#EFE0A6",
        ink: "#171A21",
        inkMuted: "#4E5360",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        hand: ["var(--font-hand)", "cursive"],
      },
      boxShadow: {
        polaroid:
          "0 14px 32px -8px rgba(4, 7, 14, 0.65), 0 2px 6px rgba(4, 7, 14, 0.45)",
        polaroidLift:
          "0 24px 48px -10px rgba(4, 7, 14, 0.8), 0 0 24px rgba(232, 169, 81, 0.22)",
        sticker: "0 10px 24px -6px rgba(4, 7, 14, 0.6)",
        lampGlow: "0 0 32px rgba(232, 169, 81, 0.24)",
      },
    },
  },
  plugins: [],
};

export default config;
