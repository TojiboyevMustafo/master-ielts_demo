export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#F4F7FD', 100: '#E4EAF6', 200: '#C5D1EA', 300: '#9AAED8', 400: '#6482C1', 500: '#3C5FA8', 600: '#274A93', 700: '#1A3A7A', 800: '#112A5E', 900: '#0A1A3F', 950: '#060F27' },
        gold: { 400: '#F4C25B', 500: '#E8AC32' },
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(10,26,63,.04), 0 10px 24px -12px rgba(10,26,63,.14)',
        lift: '0 12px 28px -12px rgba(10,26,63,.45)',
      },
      keyframes: { 'pop-in': { '0%': { opacity: 0, transform: 'translateY(12px) scale(.98)' }, '100%': { opacity: 1, transform: 'none' } } },
      animation: { 'pop-in': 'pop-in .28s cubic-bezier(.2,.8,.2,1) both' },
    },
  },
};
