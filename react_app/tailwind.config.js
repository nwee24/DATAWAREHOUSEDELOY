/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        radar: {
          green: '#10b981',
          pulse: '#34d399',
        },
        atc: {
          sky: '#38bdf8',
          alert: '#f43f5e',
          warning: '#fbbf24',
        }
      }
    },
  },
  plugins: [],
}
