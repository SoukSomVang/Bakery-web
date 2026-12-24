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

## Empty, loading, error

- Empty: `icon-chip` or a large outline icon, one line saying what is missing, and the primary action ("Add news post").
- Loading: skeleton blocks (`animate-pulse bg-gray-200 rounded`) where content will appear; spinners only inside buttons.
- Error: `alert-error` with the cause and the way out ("Refresh the page to try again").

## Icons

Material Design Icons (`@mdi/font@7.4.47`, pinned with SRI). Prefer the `-outline` variants in navigation and actions. Sizes: `text-lg` in buttons, `text-xl` in nav, `text-2xl` in tiles. Decorative icons get `aria-hidden="true"`. No emoji as icons.
