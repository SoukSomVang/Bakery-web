/** @type {import('tailwindcss').Config} */
// Shared BakeryHouse design system: values live in ../design-system/.
module.exports = {
  presets: [require('../design-system/tailwind-preset.cjs')],
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue',
    './error.vue'
  ]
}
