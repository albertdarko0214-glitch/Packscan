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
        ink: {
          DEFAULT: "#0f1117",
          800: "#1a1d27",
          700: "#252836",
        },
        mint: {
          DEFAULT: "#7ee8a2",
          50: "#f0fff7",
          100: "#d4f7e4",
          200: "#a8efca",
          400: "#7ee8a2",
          600: "#3ecf74",
          800: "#1a6b3c",
        },
        slate: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          400: "#94a3b8",
          600: "#475569",
          800: "#1e293b",
          900: "#0f172a",
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      borderRadius: {
        "xl": "12px",
        "2xl": "16px",
      }
    },
  },
  plugins: [],
};
export default config;
