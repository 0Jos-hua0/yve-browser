/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,html}"
  ],
  theme: {
    extend: {
      colors: {
        zinc: { 
          50: '#fcf3ff', 100: '#f3e6ff', 200: '#e5ccff', 300: '#d099ff',
          400: '#b866ff', 500: '#9D4EDD', 600: '#7B2CBF',
          700: '#5a189a', 
          800: '#3c096c', 
          900: '#240046', 
          950: '#10002b',
        },
        blue: { 
          100: '#fff3e0', 200: '#ffe0b2', 300: '#ffcc80', 400: '#ffb74d',
          500: '#ff9e00', 
          600: '#ff6d00', 
          700: '#e65100', 800: '#b34000', 900: '#802e00',
        }
      }
    },
  },
  plugins: [],
}
