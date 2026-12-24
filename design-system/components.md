# Components

Admin classes live in `bakery-admin/assets/css/main.css` (`@layer components`). The public site uses the same look with Tailwind utilities; the class recipe is given so both stay identical. Use these instead of writing new button or input styles. A new component is added here first.

## Buttons

| Class | Look | Use |
|---|---|---|
| `btn-primary` | Filled deep red, white text, `rounded-lg`, 44px | The one main action of a screen (Save, Add, Sign in). Public recipe: `bg-red-800 hover:bg-red-900 text-white px-6 py-3 rounded-lg font-semibold` |
| `btn-outline` | 2px deep red border, red text, fills red on hover | Secondary call to action next to a primary (public hero "Learn more") |
| `btn-secondary` | White, grey border, dark text | Cancel, Back, Refresh, Edit in lists |
| `btn-ghost` | No border, grey text, grey hover | Icon buttons in bars (menu, close) |
| `btn-danger` | White, red border and text | Delete in lists and forms. Always with a trash icon and the word "Delete" |
| `btn-danger-solid` | Filled red | Only the confirm button inside a delete confirmation dialog |
| `btn-success` | Filled green | Rare: "Publish" when it must stand apart from Save |
| `btn-sm` | Adds 36px height | Dense table rows only |

States: hover (darker fill or tinted background), `focus-visible` (2px brand ring, 2px offset), `disabled` (50% opacity, not-allowed cursor; also set `disabled` attribute), loading (spinner icon `mdi-loading mdi-spin` + verb in -ing: "Saving…", button disabled).

```html
<button type="submit" class="btn-primary" :disabled="saving">
  <i v-if="saving" class="mdi mdi-loading mdi-spin text-lg" aria-hidden="true"></i>
  {{ saving ? 'Saving…' : 'Save' }}
</button>
<button type="button" class="btn-danger" @click="confirmDelete">
  <i class="mdi mdi-delete-outline text-lg" aria-hidden="true"></i> Delete
</button>
```

## Form fields

| Class | Use |
|---|---|
| `form-label` | Every field has one, linked with `for`/`id` |
| `form-input`, `form-select`, `form-textarea` | 44px high, 16px text, grey border, brand focus ring. `aria-invalid="true"` turns the border red |
| `form-help` | Persistent hint under the field |
| `form-error` | Error under the field, red text, with `role="alert"` or inside an `aria-live` region |
| `form-check` | Checkbox / radio in brand colour |

Rules: no placeholder-only labels; mark required fields; validate on blur or submit, not per keystroke; keep the user's input after an error; password fields have a show/hide button.

## Surfaces

| Class | Use |
|---|---|
| `card` | White, 1px border, `shadow-sm`, `rounded-lg`, 24px padding: forms, panels |
| `card-interactive` | `card` + shadow-lg on hover: clickable stat and action tiles |
| `table-wrap` + `table` | White bordered box; grey header row with small uppercase labels; row hover grey-50 |
| `alert-error` / `alert-success` / `alert-info` | Inline message with icon + sentence that says what happened and what to do |
| `icon-chip` | 44px round brand-50 circle with a brand-red icon (stat cards, empty states) |

Public cards (news, products): white, `rounded-lg`, `shadow-lg`, image on top, lift on hover (`hover:shadow-2xl hover:-translate-y-2`), title turns deep red on hover.

## Badges

`badge-primary` (filled red: owner/super admin, featured), `badge-soft` (brand-50: roles, categories), `badge-neutral`, `badge-success` ("Published"), `badge-warning` ("Draft"). Always a word inside, never colour alone.

## Page layout (admin)

```html
<div class="page">
  <div class="page-header">
    <div>
      <h1 class="page-title">News</h1>
      <p class="page-subtitle">Posts shown on bakery-house.org</p>
    </div>
    <NuxtLink to="/news/create" class="btn-primary">…</NuxtLink>
  </div>
  <!-- content -->
</div>
```

Pages that use `<AdminHeader>` get the same header; put their body in `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6`.

## Navigation

- **Public**: white sticky top bar, logo left, links `text-gray-700 hover:text-red-800`, active link `text-red-800 font-semibold`; mobile menu below `lg`.
- **Admin**: white sidebar (`w-64`) with the logo, grouped links (Content / Settings). Item: 44px, icon + label, hover `bg-primary-50 text-primary-800`; active adds a 4px deep-red bar on the left and `aria-current="page"`. The signed-in user (avatar initial, email, role badge) and **Log out** sit at the bottom, apart from the links. Below `lg` the sidebar becomes a drawer opened from a top bar, with a backdrop and a close button.

## Lists: search, filter, sort

- **Admin** — `<AdminListToolbar>` + `useListControls()` (`bakery-admin/components/AdminListToolbar.vue`, `composables/useListControls.js`). Search box on its own row (every word must match, any order, accents ignored), page filters in the `#filters` slot (`md:w-40/44` selects with visible labels), "Sort by" select, live result count ("Showing 3 of 26 bakery items") and **Clear search & filters** when anything is active. Default sort: newest first for content (news, items), A–Z for reference lists (types, branches). Sort helpers: `byDate`, `byText`, `byNumber` (missing values last).
- **Public** — `<ProductCatalog type="bakery|cake">` (`bakery-public/components/ProductCatalog.vue`): search + sort (newest first by default, oldest, A–Z, Z–A), result count, product cards and **Show more** (12 at a time) instead of numbered pages.

## Product card (public)

`rounded-3xl` white card with a warm red-tinted shadow (`rgba(127,29,29,…)`), lifts 4px on hover. Square photo (`aspect-square`, zooms 106% over 700ms), **New** pill (deep red, uppercase) for items under 30 days old, a round white "+" that slides in on hover. Name bold (turns red on hover), description 2 lines, then a hairline and up to three care highlights with the manual's icons (clock "Keeps 7 days", oven "Can reheat", fridge "Keep cool"). The whole card is one button that opens the quick view. **No ordering or prices** — the site does not sell online.

**Quick view** — native `<dialog>` (focus trapped, Esc and backdrop close it, rises in 260ms, off for reduced motion): photo left / details right on desktop, stacked on phones; italic name, description, shelf-life tile (red-50) and reheat tile (green-50 when reheatable), storage chips, and a **Full care guide →** link to `/manual?q=<name>`.

Section heading on catalog pages: red uppercase eyebrow, **bold italic** title (`text-3xl md:text-5xl`), 64×4px deep-red rule. "Show more" is an outlined pill (2px red border, fills red on hover).

## Manual (care guide) card

Photo hero like the other pages (`prop-image.jpeg` + red-950→red-900 gradient, italic title, white rule); the toolbar card overlaps the hero. One `rounded-3xl` card per product led by a 176px photo banner with a dark bottom gradient, white type pill, red shelf-life tile (number + DAYS) and the product name in italic white. Rows **Reheat · After closing · Display · Take care**, each label with a small red (amber for precautions) dot; values are icon chips (green = can reheat, amber = precautions, gray = methods). Type chips show counts (pressed = filled red). `?q=` pre-fills the search. **Print** prints the full filtered list without header, footer or toolbar. Care labels and icons come from `composables/useCareInfo.js`, shared with the product quick view.

## Empty, loading, error

- Empty: `icon-chip` or a large outline icon, one line saying what is missing, and the primary action ("Add news post").
- Loading: skeleton blocks (`animate-pulse bg-gray-200 rounded`) where content will appear; spinners only inside buttons.
- Error: `alert-error` with the cause and the way out ("Refresh the page to try again").

## Icons

**One standard: Google Material Symbols Rounded, filled (FILL 1, weight 400), in brand red or the surrounding text colour.**

- **Public site:** `<AppIcon name="…" />` (`bakery-public/components/AppIcon.vue`). Size with `text-*` (default 20px: `text-base` 16, `text-xl` 20, `text-2xl` 24, `text-[32px]`). Colour with `text-*` (brand red `text-red-800` on light backgrounds, white on red). Every name must be listed in the `icon_names` subset in `bakery-public/assets/css/fonts.css` (alphabetical), which keeps the font a few KB.
- **Negatives:** `:slash="true"` draws the same diagonal stroke for every "avoid / cannot" (cannot reheat, keep airtight, avoid moisture, avoid sunlight). Set `--icon-bg` to the background colour behind the icon so the stroke has a clean gap.
- **Care icons** (manual, product cards, quick view) come from `bakery-public/composables/useCareInfo.js`: microwave, timer, kitchen (fridge), ac_unit (cold), inventory_2 (box), air (airtight), cake (cake case), bakery_dining (bakery case), room_service (glass dome), water_drop, light_mode, device_thermostat, back_hand.
- **UI icons:** chevron_left/right, expand_more, arrow_forward/upward/downward, first_page/last_page, add, close, menu, search, check, print, calendar_today, person, newspaper, call, mail, location_on, chat, schedule, hotel, local_cafe, restaurant.
- **Not redrawn:** brand logos (WhatsApp, Facebook, TikTok, partner logos) and flags stay as their official images.
- **Admin:** uses Material Design Icons (`@mdi/font@7.4.47`, same Material design language) via `<i class="mdi mdi-…">`; prefer the `-outline` variants in navigation. Moving the admin to Material Symbols is optional.
- No hand-pasted `<svg>` icons and no emoji as icons. Decorative icons are `aria-hidden` (AppIcon does this); an icon-only button needs an `aria-label`.
