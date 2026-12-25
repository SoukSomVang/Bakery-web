/** @type {import('tailwindcss').Config} */
module.exports = {
  // hover: styles only on devices that can hover, so a tapped card on a phone
  // doesn't stay lifted/zoomed after the finger leaves.
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
    "./error.vue"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef2f2',
          500: '#ef4444',
          800: '#991b1b',
          900: '#7f1d1d',
        }
      },
      fontFamily: {
        sans: ['Noto Sans Lao', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}