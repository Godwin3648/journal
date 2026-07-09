/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B0C10',
        surface: '#121212',
        card: '#1F2833',
        gold: {
          light: '#E6C687',
          DEFAULT: '#C5A059',
          dark: '#AA843A',
          bright: '#D4AF37',
        },
        success: {
          light: '#69F0AE',
          DEFAULT: '#00E676',
          dark: '#00C853',
          bg: '#1B5E20',
        },
        danger: {
          light: '#FF5252',
          DEFAULT: '#FF1744',
          dark: '#D50000',
          bg: '#B71C1C',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#A0AEC0',
          muted: '#718096',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 10px rgba(197, 160, 89, 0.2)',
        'gold-lg': '0 0 20px rgba(197, 160, 89, 0.4)',
      }
    },
  },
  plugins: [],
}
