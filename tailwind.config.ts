import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'svs-black': '#0A0A0A',
        'svs-white': '#F5F5F0',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'monospace'],
        accent:  ['var(--font-accent)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
