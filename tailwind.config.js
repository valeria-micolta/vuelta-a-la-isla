/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#E8C9B0',
        app: '#FAF7F4',
        gold: '#EDD96A',
        'stat-blue': '#B8C8E0',
        'stat-teal': '#A8D4CC',
        'stat-rose': '#E8C0D0',
        dark: '#1A1612',
      },
      fontFamily: {
        sans: ['"General Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
