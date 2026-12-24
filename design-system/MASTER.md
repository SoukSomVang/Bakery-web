# BakeryHouse design system

One visual language for **bakery-house.org** (public site) and the **admin panel**. Values were taken from the live public site, not invented: the admin now follows it.

Files in this folder:

| File | What it is |
|---|---|
| `MASTER.md` | This file: principles, colour, type, spacing, radius, elevation, motion, accessibility |
| `tokens.css` | The tokens as CSS variables. **Source of truth.** |
| `tailwind-preset.cjs` | The same values as a Tailwind preset (`presets: [require('../design-system/tailwind-preset.cjs')]`). Keep in sync with `tokens.css`. |
| `components.md` | Components, their variants, states and usage rules |

Used by: `bakery-admin` (`tailwind.config.js` preset + `assets/css/main.css` imports `tokens.css`). The public site already uses the same values through Tailwind's `red`/`gray` scales; it can switch to the preset with no visual change (`primary-500` and `primary-800` are identical).

## 1. Principles

1. **Warm, simple, trustworthy.** White surfaces, one deep bakery red, generous space. The food photos are the colour; the UI stays quiet.
2. **One red, used with intent.** Deep red (`--color-primary`, `#991b1b`) marks *the* action, the current place and the brand. Never decorate with it.
3. **Same component for the same job.** A primary action looks the same on the website and in the admin.
4. **Readable for everyone.** Lao and English text, 4.5:1 contrast, keyboard friendly, works on a phone.

## 2. Colour

| Token | Value | Use |
|---|---|---|
| `--color-primary` | `#991b1b` brand-800 | Primary buttons, active nav, links, brand panels. White text on it: 8.3:1 |
| `--color-primary-hover` | `#7f1d1d` brand-900 | Hover/pressed of primary |
| `--color-primary-soft` | `#fef2f2` brand-50 | Active nav background, soft badges, icon chips |
| `--color-accent` | `#dc2626` brand-600 | Small highlights, focus outline, browser theme colour |
| `--color-bg` | `#f9fafb` | Page background (admin), alternating sections (public) |
| `--color-surface` | `#ffffff` | Cards, nav bar, sidebar, modals |
| `--color-border` / `-strong` | `#e5e7eb` / `#d1d5db` | Card borders / input borders |
| `--color-text-strong` | `#111827` | Headings |
| `--color-text` | `#1f2937` | Body |
| `--color-text-muted` | `#4b5563` | Secondary text |
| `--color-text-subtle` | `#6b7280` | Hints, meta. **Lightest grey allowed for text** (4.8:1). `gray-400` is for icons/dividers only |
| `--color-danger` | `#dc2626` | Delete, errors |
| `--color-success` | `#15803d` | Saved, published |
| `--color-warning` | `#b45309` | Draft, needs attention |
| `--color-footer` | `#111827` | Public footer |

Rules:
- Danger and brand are both red. Danger is therefore **always outlined or labelled** (`Delete` text + trash icon), and a filled red button only appears inside a confirmation dialog. Primary is always filled deep red.
- Never use colour alone for meaning: status badges carry a word ("Published", "Draft"), errors carry an icon and a sentence.
- Themes: both apps are light-only today (the public site has no dark mode). If dark mode is added, design it for both apps at once and re-check every pair for 4.5:1.

## 3. Typography

- Family: **Noto Sans Lao** (Google Fonts, `display=swap`), then Inter, then system UI. One family for Lao and English.
- Scale (rem): 12 meta · 14 labels, table cells, nav · **16 body and inputs** · 18 card titles · 20 section titles · 24–30 admin page titles · 36+ public section headings.
- Weights: 400 body · 500 labels, nav · 600 buttons, card titles · 700 headings.
- Line height 1.5 for body. Numbers in tables and stats use tabular figures (`.num`).

## 4. Spacing and layout

- 4px grid (Tailwind units). Common steps: 8, 12, 16, 24, 32, 48.
- Page container: `max-w-7xl` with `px-4 sm:px-6 lg:px-8` (admin) · public uses `container` max 1200px with `px-4`.
- Vertical rhythm: 24px between blocks inside a page, 40px between page sections.
- Breakpoints: Tailwind defaults (sm 640, md 768, lg 1024, xl 1280). Check 320, 390, 768 and 1280 widths.

## 5. Radius

`rounded-lg` (8px) is the default for buttons, inputs and cards on both sites. `rounded-full` for pills, avatars, icon chips and floating buttons. `rounded-2xl` only for large feature blocks (login card, logo tile).

## 6. Elevation

| Level | Token | Use |
|---|---|---|
| 0 | border only | Tables, form cards in the admin |
| 1 | `--shadow-sm` | Resting cards and buttons |
| 2 | `--shadow-md` | Info tiles (public contact cards) |
| 3 | `--shadow-lg` | Product/news cards (public), hover state of admin cards |
| 4 | `--shadow-xl` | Hover of public cards, drawers, modals |

## 7. Motion

- Durations: 150ms (colour, small), 200ms (default), 300ms (cards lifting, drawers).
- Only `transform`, `opacity`, colour and shadow animate. Cards may lift (`-translate-y-1`) on hover on the public site.
- `prefers-reduced-motion: reduce` sets every duration to 0 (in `tokens.css` and the admin base styles).

## 8. Accessibility checklist

- Text contrast ≥ 4.5:1 (checked values above). Focus is always visible: 2px accent ring/outline with offset.
- Targets ≥ 44px tall for buttons, inputs and nav items (`btn-sm` 36px only inside dense table rows).
- Every input has a visible `<label>`; errors sit next to the field with `aria-invalid` and `role="alert"`.
- Icons beside text get `aria-hidden="true"`; icon-only buttons get `aria-label`.
- Pages have one `h1`, headings in order, a "Skip to content" link (admin) and `aria-current="page"` on the active nav item.
- Empty, loading and error states exist for every list.

## 9. Language

The public site uses `useTranslation()` (EN/LO). The admin is English-only by decision (internal tool, no i18n system); keep its copy short and plain so it can be translated later.
