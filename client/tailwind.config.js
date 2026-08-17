/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        burmese: ['"Pyidaungsu"', '"Noto Sans Myanmar"', 'sans-serif'],
        sans: ['"Noto Sans Myanmar"', '"Pyidaungsu"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        duo: {
          green: '#58cc02',
          'green-dark': '#46a302',
          'green-light': '#8ee000',
          blue: '#1cb0f6',
          'blue-dark': '#1899d6',
          red: '#ff4b4b',
          'red-dark': '#ea2b2b',
          yellow: '#ffc800',
          'yellow-dark': '#e5a500',
          purple: '#ce82ff',
          'purple-dark': '#a855f7',
          gold: '#ffd900',
          card: '#ffffff',
          'border-gray': '#e5e7eb',
          'subtle-gray': '#f7f7f7',
        }
      },
      boxShadow: {
        '3d-green': '0 4px 0 0 #46a302',
        '3d-green-active': '0 0 0 0 #46a302',
        '3d-blue': '0 4px 0 0 #1899d6',
        '3d-blue-active': '0 0 0 0 #1899d6',
        '3d-red': '0 4px 0 0 #ea2b2b',
        '3d-yellow': '0 4px 0 0 #e5a500',
        '3d-gray': '0 4px 0 0 #d1d5db',
        '3d-subtle': '0 2px 0 0 #e5e7eb',
      },
      animation: {
        'bounce-short': 'bounceShort 0.5s ease-in-out',
        'wobble': 'wobble 0.8s ease-in-out',
        'pulse-subtle': 'pulseSubtle 2s infinite',
      },
      keyframes: {
        bounceShort: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        wobble: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-8deg)' },
          '75%': { transform: 'rotate(8deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.9', transform: 'scale(1.03)' },
        }
      }
    },
  },
  plugins: [],
}
