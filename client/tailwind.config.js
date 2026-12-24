/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7FB',
        surface: '#FFFFFF',
        rail: '#1C1B29',
        ink: '#1C1B29',
        muted: '#64748B',
        primary: {
          50: '#F6F7FB',
          100: '#ECEFF4',
          200: '#D8DDE6',
          300: '#B5BDCC',
          400: '#828DA4',
          500: '#49475E',
          600: '#1C1B29',
          700: '#171622',
          800: '#12111B',
          900: '#0D0C14',
        },
        secondary: {
          50: '#F4FAFB',
          100: '#E6F4F7',
          200: '#CDE8EE',
          300: '#A2D4DF',
          400: '#72B7C8',
          500: '#4A96A9',
          600: '#3B7B8B',
          700: '#31626F',
          800: '#2A505A',
          900: '#24424A',
        },
        accent: {
          blush: '#FFDCE1',
          peach: '#FFF2DE',
          lavender: '#EFE6FF',
          mint: '#E6F4F7',
          neutral: '#ECEFF4',
          softBlue: '#E6F4F7',
          softPink: '#FFDCE1',
          softYellow: '#FFF2DE',
          coral: '#FFF2DE',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        slogan: ['Caveat', 'cursive', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 12px rgba(28, 27, 41, 0.04)',
        'soft-lg': '0 6px 24px rgba(28, 27, 41, 0.06)',
        'glass': '0 2px 12px rgba(28, 27, 41, 0.04)',
        'dark-card': '0 6px 24px rgba(0, 0, 0, 0.28)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        pulseSlow: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.03)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' }
        }
      },
      animation: {
        'pulse-slow': 'pulseSlow 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
