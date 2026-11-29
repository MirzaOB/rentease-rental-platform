/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          caramel: '#C05800',
          cocoa: '#713600',
          cream: '#FDFBD4',
          espresso: '#38240D',
          muted: '#78685A',
          border: '#E7DFC6',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
