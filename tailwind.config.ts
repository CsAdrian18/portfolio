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
        paper: "#F6F1E7",
        paperLight: "#FAF7F0",
        sand: "#E8DFD2",
        espresso: "#1E1815",
        espressoMuted: "#544841",
        rust: "#A4502F",
        rustDark: "#823D22",
        olive: "#5C6B4E",
        rule: "#D5C9B8",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        editorial: "4px 4px 0px 0px #1E1815",
        editorialRust: "4px 4px 0px 0px #A4502F",
      },
    },
  },
  plugins: [],
};

export default config;
