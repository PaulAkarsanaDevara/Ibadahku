/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: 'var(--c-paper)',
        ink: 'var(--c-ink)',
        night: 'var(--c-night)',
        brand: {
          50: '#eef3ef', 100: '#dbe6de', 200: '#b9cfc0', 300: '#8fb09b', 400: '#5f8a71',
          500: '#3f6b54', 600: '#2f5743', 700: '#274736', 800: '#1f382b', 900: '#182b21',
        },
      },
      fontFamily: {
        arab: ['"Amiri"', '"Scheherazade New"', 'serif'],
        display: ['Georgia', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [],
};
