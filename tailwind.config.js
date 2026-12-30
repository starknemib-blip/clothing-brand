/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#000000',
          dark: '#000000',
          light: '#2A2A2A',
        },
        sand: {
          DEFAULT: '#E8E2D9',
          light: '#F6F4F0',
          dark: '#C9C0B3',
        },
        ivory: '#FAF9F7',
        obsidian: '#000000',
        champagne: {
          DEFAULT: '#000000',
          light: '#E8E2D9',
          dark: '#1A1A1A',
        },
        charcoal: '#1A1A1A',
        muted: '#7A756E',
        stoneWarm: '#EAE6DF',
      },
      fontFamily: {
        heading: ['var(--font-serif)', 'Georgia', 'serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 10px 30px rgba(0, 0, 0, 0.06)',
        card: '0 4px 18px rgba(0, 0, 0, 0.04)',
        xton: '0 2px 20px 0 rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
};
