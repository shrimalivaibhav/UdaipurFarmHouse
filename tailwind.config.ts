import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sandstone: {
          50: "#FAF8F4",
          100: "#F3EFE7",
          200: "#E6DFD1",
          300: "#D4C8B4",
          400: "#B8A88E",
          500: "#9A886D",
        },
        charcoal: {
          DEFAULT: "#1C2421",
          700: "#2F3B36",
          600: "#47554F",
          500: "#63726C",
        },
        aravalli: {
          50: "#ECF6F3",
          100: "#D1EAE2",
          200: "#A5D5C7",
          500: "#2A8A72",
          600: "#1F6F5B",
          700: "#175747",
          800: "#124438",
        },
        terracotta: {
          50: "#FDF4EE",
          100: "#FAE4D5",
          200: "#F3C5A8",
          500: "#C26D3A",
          600: "#A8592C",
          700: "#8A4520",
        },
        veto: {
          50: "#FEF2F2",
          100: "#FEE2E2",
          600: "#B91C1C",
          700: "#991B1B",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        serif: [
          "Georgia",
          "Cambria",
          "Times New Roman",
          "Times",
          "serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        card: "0 1px 3px rgba(28, 36, 33, 0.05), 0 1px 2px rgba(28, 36, 33, 0.03)",
        elevated: "0 10px 25px -5px rgba(28, 36, 33, 0.08), 0 4px 10px -2px rgba(28, 36, 33, 0.04)",
      },
    },
  },
  plugins: [typography],
};

export default config;
