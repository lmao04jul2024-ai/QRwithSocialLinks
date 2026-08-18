/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4f46e5',
          foreground: '#ffffff',
        },
        surface: {
          DEFAULT: '#faf8ff',
          dim: '#d2d9f4',
          bright: '#faf8ff',
          container: {
            lowest: '#ffffff',
            low: '#f2f3ff',
            DEFAULT: '#eef0ff',
            high: '#e8eaff',
            highest: '#e2e4ff',
          },
        },
        secondary: {
          DEFAULT: '#5c5d72',
          700: '#4a4b5c',
          900: '#3a3b4a',
        },
        accent: {
          teal: '#2dd4bf',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        display: ['Inter', 'ui-sans-serif'],
      },
      borderRadius: {
        'eight': '8px',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}