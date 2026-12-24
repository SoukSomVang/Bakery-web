// BakeryHouse Tailwind preset — same values as design-system/tokens.css.
// Use in an app's tailwind.config.js:  presets: [require('../design-system/tailwind-preset.cjs')]
// Change a value here AND in tokens.css.
const brand = {
  50: '#fef2f2',
  100: '#fee2e2',
  200: '#fecaca',
  300: '#fca5a5',
  400: '#f87171',
  500: '#ef4444',
  600: '#dc2626',
  700: '#b91c1c',
  800: '#991b1b',
  900: '#7f1d1d',
  950: '#450a0a'
}

module.exports = {
  theme: {
    extend: {
      colors: {
        // `primary` keeps the name the public site already uses; DEFAULT = brand red-800.
        primary: { ...brand, DEFAULT: brand[800] },
        brand,
        // Warm neutrals ("flour & cream"), same as --cream-* in tokens.css
        cream: { 50: '#fdfbf7', 100: '#faf6f0', 200: '#f3ece1', 300: '#e8dccb', 400: '#d6c4ab' },
        danger: { DEFAULT: '#dc2626', soft: '#fef2f2' },
        success: { DEFAULT: '#15803d', soft: '#f0fdf4' },
        warning: { DEFAULT: '#b45309', soft: '#fffbeb' }
      },
      fontFamily: {
        sans: ['Noto Sans Lao', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      transitionDuration: {
        fast: '150ms',
        base: '200ms',
        slow: '300ms'
      },
      zIndex: {
        sticky: '40',
        overlay: '50',
        modal: '60'
      }
    }
  }
}
