import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#0a0a0f', card: '#13131a', hover: '#1a1a24' },
        border: { DEFAULT: '#1e1e2a', light: '#2a2a3a' },
        accent: { DEFAULT: '#7c3aed', light: '#a78bfa', dim: '#5b21b6' },
        muted: '#71717a',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(124, 58, 237, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(124, 58, 237, 0.6)' },
        },
      },
    },
  },
  plugins: [],
};
export default config;
