
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#460df2",
        "background-light": "#ffffff",
        "background-dark": "#141022",
        "text-primary-light": "#131118",
        "text-secondary-light": "#6b608a",
        "text-primary-dark": "#f0f0f0",
        "text-secondary-dark": "#a0a0b0",
        "surface-light": "#f6f5f8",
        "surface-dark": "#1e1a2e",
        "border-light": "#f1f0f5",
        "border-dark": "#2a263c",
        // 보라색 액센트 (debug.txt 스타일)
        purple: {
          500: '#7000E3',
          600: '#6841E3',
          700: '#5F39CA',
        },
        // 베이지 테마 (선택사항)
        beige: {
          50: '#FAFAFA',
          100: '#F5EBE4',
          200: '#e8e1da',
          300: '#e4dcd5',
        },
      },
      fontFamily: {
        display: ["GmarketSans", "Space Grotesk", "sans-serif"],
        cinematic: ["Cinzel Decorative", "serif"],
      },
      animation: {
        "grid-pan": "grid-pan 20s linear infinite",
        flicker: "flicker 1.5s infinite",
        "fade-in-up": "fade-in-up 1s ease-out forwards",
        "fade-in-left": "fade-in-left 1s ease-out forwards",
        "fade-in-right": "fade-in-right 1s ease-out forwards",
      },
      keyframes: {
        "grid-pan": {
          "0%": { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "100% 100%" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.8" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-left": {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "fade-in-right": {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config
