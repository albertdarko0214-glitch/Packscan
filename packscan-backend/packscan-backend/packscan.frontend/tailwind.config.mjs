/** @type {import('tailwindcss').Config} */
export default {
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
          soft: "#1a1d27",
          muted: "#2a2d3a",
        },
        lime: {
          DEFAULT: "#8aff6e",
          dim: "#6dd955",
          pale: "#d4ffc9",
          dark: "#1a3d10",
        },
        surface: {
          DEFAULT: "#f7f8fa",
          raised: "#ffffff",
          border: "#e4e7ed",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      borderRadius: {
        DEFAULT: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
      },
    },
  },
  plugins: [],
};
