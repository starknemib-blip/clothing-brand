/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#f53f85',
          dark: '#d92b6f',
          light: '#ff6ba3',
        },
        // Keep semantic aliases mapped cleanly so Admin & shared components stay cohesive
        ivory: '#f8f8f8',
        obsidian: '#000000',
        champagne: {
          DEFAULT: '#f53f85',
          light: '#ff70a6',
          dark: '#d92b6f',
        },
        charcoal: '#222222',
        muted: '#777777',
        stoneWarm: '#eeeeee',
      },
      fontFamily: {
        heading: ['"Cabin"', 'system-ui', 'sans-serif'],
        serif: ['"Cabin"', 'system-ui', 'sans-serif'],
        sans: ['"Lato"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 8px 25px rgba(0, 0, 0, 0.08)',
        card: '0 4px 18px rgba(0, 0, 0, 0.05)',
        xton: '0 2px 28px 0 rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
};
