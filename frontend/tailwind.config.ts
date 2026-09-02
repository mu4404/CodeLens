import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        accent: { DEFAULT: "#1f8a5b", soft: "#e6f4ed", border: "#b8dfc9" },
        crit: { DEFAULT: "#c0282d", soft: "#fef2f2", border: "#fecaca" },
        warn: { DEFAULT: "#b45309", soft: "#fffbeb", border: "#fde68a" },
        info: { DEFAULT: "#1d4ed8", soft: "#eff6ff", border: "#bfdbfe" },
        muted: { DEFAULT: "#6e6e73", 2: "#86868b" },
        surface: { DEFAULT: "#ffffff", 2: "#f5f5f7" },
        border: "#d2d2d7",
      },
      transitionTimingFunction: {
        ios: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        snap: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      boxShadow: {
        card: "0 1px 4px rgb(0 0 0 / 0.06), 0 0 0 1px rgb(0 0 0 / 0.06)",
        "card-hover":
          "0 8px 32px rgb(0 0 0 / 0.10), 0 0 0 1px rgb(0 0 0 / 0.06)",
        float:
          "0 20px 60px rgb(0 0 0 / 0.15), 0 0 0 1px rgb(0 0 0 / 0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
