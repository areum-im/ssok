
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#f97b06', // 원래 테마의 주요 색상 (참고용)
        'background-light': '#f8f7f5',
        'background-dark': '#121212',
        'surface-light': '#ffffff',
        'surface-dark': '#1f1f1f',
        'muted-light': '#6b7280',
        'muted-dark': '#9ca3af',
        // 우리가 사용할 black & silver 테마 색상
        'ssok-black': '#212121',
        'ssok-silver': '#C0C0C0',
        'ssok-dark-silver': '#A9A9A9',
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        cinematic: ['Cinzel Decorative', 'serif'],
      },
      animation: {
        'grid-pan': 'grid-pan 20s linear infinite',
        flicker: 'flicker 1.5s infinite',
        'fade-in-up': 'fade-in-up 1s ease-out forwards',
        'fade-in-left': 'fade-in-left 1s ease-out forwards',
        'fade-in-right': 'fade-in-right 1s ease-out forwards',
      },
      keyframes: {
        'grid-pan': {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '100% 100%' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'fade-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
export default config
