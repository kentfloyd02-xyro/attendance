/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          blue: '#3B82F6',
          violet: '#8B5CF6',
          navy: '#060B18',
          charcoal: '#0B1222',
        },
      },
      borderRadius: {
        glass: '1rem',
      },
    },
  },
  plugins: [],
};
