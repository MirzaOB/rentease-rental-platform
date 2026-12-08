/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          caramel: '#72383D',  // Muted burgundy / wine red (brand accent, badges, focus rings)
          cocoa: '#72383D',    // Muted burgundy / wine red (primary CTA & price highlight)
          cream: '#EFE9E1',    // Warm off-white / cream (hero, sticky summary, card tint)
          espresso: '#322D29', // Deep charcoal / warm espresso (headings, body ink, dark footer)
          muted: '#6E6359',    // Accessible muted warm charcoal-taupe
          taupe: '#AC9C8D',    // Warm taupe (secondary accents)
          border: '#D1C7BD',   // Soft greige / light sand (borders)
          cool: '#D9D9D9',     // Light cool gray (subtle dividers)
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
