import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0a0e18",
          secondary: "#0f1524",
          card: "#131929",
          hover: "#1a2236",
          border: "#1e2d45",
        },
        accent: {
          blue: "#4e9cff",
          "blue-dim": "#2563eb",
          green: "#2ecc71",
          "green-dim": "#16a34a",
          red: "#ef4444",
          yellow: "#f59e0b",
          purple: "#a855f7",
        },
        text: {
          primary: "#e2e8f0",
          secondary: "#94a3b8",
          muted: "#475569",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
