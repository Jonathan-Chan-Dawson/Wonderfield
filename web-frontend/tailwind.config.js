/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Wonderfield palette
        ivory: { DEFAULT: '#F8F5EA', deep: '#EFE9D5', line: '#E2DAC0' },
        forest: { DEFAULT: '#173D32', 900: '#0E2A21', 800: '#173D32', 700: '#21503F', 600: '#2D6652' },
        lime: { DEFAULT: '#C7F36B', deep: '#A6D84A', ink: '#4E7A12' },
        coral: { DEFAULT: '#FF795D', deep: '#E85F43', soft: '#FFE3DB' },
        amber: { DEFAULT: '#F2C66D', soft: '#FBEFCF' },
        sage: { DEFAULT: '#A8B9A0', soft: '#DDE6D8', deep: '#6D8A6F' },
        charcoal: '#202923',
        // Legacy token names (remapped so older class names stay on-palette)
        ink: { 950: '#0E2A21', 900: '#173D32', 800: '#1E4A3D', 700: '#33503F', 500: '#5E7567', 300: '#A8B9A0' },
        paper: '#F8F5EA',
        brand: { DEFAULT: '#173D32', soft: '#E9F6C8', deep: '#0E2A21' },
        mint: '#9BD34A',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'ui-serif', 'serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 0 rgba(23,61,50,.06), 0 10px 28px -14px rgba(23,61,50,.28)',
        lift: '0 2px 0 rgba(23,61,50,.08), 0 22px 44px -18px rgba(23,61,50,.45)',
        pop: '0 4px 0 #0E2A21',
        glow: '0 0 40px rgba(199,243,107,.45)',
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        flame: { '0%,100%': { transform: 'scale(1) rotate(-2deg)' }, '50%': { transform: 'scale(1.12) rotate(3deg)' } },
      },
      animation: { floaty: 'floaty 6s ease-in-out infinite', flame: 'flame 1.4s ease-in-out infinite' },
    },
  },
  plugins: [],
};
