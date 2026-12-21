/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#fbf8f2',
        cream: '#f1e9db',
        sand: '#e7ddcc',
        ink: '#15231e',
        forest: '#1e5b46',
        deep: '#143d31',
        fern: '#3f7a5f',
        lime: '#d8e8b8',
        marigold: '#f2a93b',
        coral: '#d95d39',
        muted: '#6b756f',
        line: '#e4dccd',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 18px 50px -28px rgba(20, 61, 49, 0.35)',
        lift: '0 10px 30px -18px rgba(20, 61, 49, 0.45)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        rise: 'rise .5s ease-out both',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};
