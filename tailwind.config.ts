import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "#0a0a0a",
        raised: "#141414",
        overlay: "#1a1a1a",
        hover: "#1f1f1f",
        active: "#2a2a2a",
        "text-primary": "#fafafa",
        "text-secondary": "#a1a1aa",
        "text-tertiary": "#71717a",
        "border-default": "rgba(255,255,255,0.08)",
        "border-strong": "rgba(255,255,255,0.15)",
        accent: "#a78bfa",
        "accent-hover": "#8b5cf6",
        error: "#e5484d",
        warning: "#f0a000",
        success: "#30a46c",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "bento": "20px",
      },
    },
  },
  plugins: [],
};
export default config;