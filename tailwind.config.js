/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stellar: {
          50: '#f0f4ff',
          100: '#dbe4ff',
          200: '#bacaff',
          300: '#8ca6ff',
          400: '#5874f6',
          500: '#3445e5',
          600: '#232cc9',
          700: '#1b22a0',
          800: '#191f80',
          900: '#0e1248',
          950: '#070a2b',
        },
        brand: {
          dark: '#0B0F19',
          card: '#111827',
          cardBorder: '#1F2937',
          accent: '#6366F1'
        }
      }
    },
  },
  plugins: [],
}
