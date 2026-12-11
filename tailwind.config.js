/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f4f7f2',
        ink: '#0e2a22',
        muted: '#4a5f56',
        edge: '#d5e0d8',
        brand: {
          DEFAULT: '#1f6b4f',
          50: '#e3eee6',
          100: '#d0e4d8',
          200: '#a3c9b1',
          300: '#6fa889',
          400: '#3d876a',
          500: '#1f6b4f',
          600: '#195840',
          700: '#134631',
          800: '#0e3424',
          900: '#0a2a1c',
        },
        lime: {
          accent: '#b6f26b',
          soft: '#d8f7a8',
        },
      },
      fontFamily: {
        sora: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
