<template>
  <!-- One sheet of the paper-style manual: logo and date, title, red column
       headings, one row per product, icon legend (Lao and English) and the
       address. Used for printing (all rows on one sheet) and for the PDF
       download (one sheet per page). -->
  <div class="ps-sheet">
    <template v-if="showTop">
      <div class="ps-top">
        <div class="ps-brand">
          <img :src="logoRed" alt="" class="ps-logo" />
          <div><strong>BakeryHouse</strong><br />Holding Company Limited</div>
        </div>
        <div class="ps-date">{{ isLao ? 'ວັນທີ' : 'Date' }}: {{ date }}</div>
      </div>
      <h1 class="ps-title">{{ t('manual.title') }}</h1>
    </template>

    <table v-if="items.length" class="ps-table">
      <thead>
        <tr>
          <th class="ps-no">{{ t('manual.table.no') }}</th>
          <th class="ps-name">{{ t('manual.table.items') }}</th>
          <th>{{ t('manual.table.image') }}</th>
          <th>{{ t('manual.table.shelfLife') }}</th>
          <th>{{ t('manual.table.reheatForCustomer') }}</th>
          <th>{{ t('manual.table.reheatTime') }}</th>
          <th>{{ t('manual.table.storageAfterClosing') }}</th>
          <th>{{ t('manual.table.displayMethod') }}</th>
          <th>{{ t('manual.table.precautions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, i) in items" :key="item.id" class="ps-row">
          <td class="ps-no">{{ start + i + 1 }}</td>
          <td class="ps-name">{{ item.name }}</td>
          <td class="ps-img">
            <img v-if="thumbs" :src="thumbOf(item)" alt="" crossorigin="anonymous" @error="onThumbError" />
          </td>
          <td class="ps-num">{{ shelfLife(item) || 7 }} {{ t('manual.days') }}</td>
          <td>
            <span class="ps-icons">
              <AppIcon :name="reheat(item).icon" :slash="reheat(item).slash" :class="reheat(item).ok ? 'ps-ok' : 'ps-no-go'" />
              <span v-if="reheat(item).ok && reheat(item).temperature">{{ reheat(item).temperature }}</span>
            </span>
          </td>
          <td>
            <span v-if="reheat(item).ok && reheat(item).time" class="ps-icons"><AppIcon :name="careIcons.time" />{{ reheat(item).time }}</span>
            <span v-else>-</span>
          </td>
          <td><span class="ps-icons"><AppIcon v-for="x in storageOf(item)" :key="x.key" :name="x.icon" :slash="x.slash" /></span></td>
          <td><span class="ps-icons"><AppIcon v-for="x in displayOf(item)" :key="x.key" :name="x.icon" :slash="x.slash" /></span></td>
          <td><span class="ps-icons ps-warn"><AppIcon v-for="x in precautionsOf(item)" :key="x.key" :name="x.icon" :slash="x.slash" /></span></td>
        </tr>
      </tbody>
      <!-- Print only: keeps rows clear of the address at the foot of each page -->
      <tfoot v-if="footer === 'fixed'"><tr><td colspan="9" class="ps-spacer"></td></tr></tfoot>
    </table>

    <div v-if="showLegend" class="ps-legend">
      <h2>{{ legendTitle }}</h2>
      <ul>
        <li v-for="l in legend" :key="l.key">
          <AppIcon :name="l.icon" :slash="l.slash" :class="l.cls" />
          <span><span class="ps-lo">{{ l.lo }}</span><span class="ps-en">{{ l.en }}</span></span>
        </li>
      </ul>
    </div>

    <div v-if="footer !== 'none'" class="ps-footer" :class="`ps-footer--${footer}`">
      Address: Nongnieng Village, Xaysettha District, Vientiane Capital, Lao PDR<br />
      Support: 020 55221214 · https://bakery-house.org
      <span v-if="pageLabel" class="ps-page-no">{{ pageLabel }}</span>
    </div>
  </div>
</template>

<script setup>
import logoRed from '~/assets/images/logo/logo-red-640.webp'
import fallbackImage from '~/assets/images/cake-section.jpeg'
import { careIcons } from '~/composables/useCareInfo'
import en from '~/locales/en.json'
import lo from '~/locales/lo.json'

const props = defineProps({
  items: { type: Array, default: () => [] },
  start: { type: Number, default: 0 }, // row number offset on later pages
  showTop: { type: Boolean, default: true },
  showLegend: { type: Boolean, default: true },
  thumbs: { type: Boolean, default: false }, // photos load only when needed
  date: { type: String, default: '' },
  footer: { type: String, default: 'fixed' }, // 'fixed' (print) | 'page' (PDF page) | 'none'
  pageLabel: { type: String, default: '' }
})

const { t, isLao } = useTranslation()
const { shelfLife, reheat, storageOf, displayOf, precautionsOf } = useCareInfo()

const imageOf = (item) =>
  (item?.imageUrl && item.imageUrl.trim()) ||
  (Array.isArray(item?.images) && item.images.find((img) => img && img.trim())) ||
  ''
// Small square imgur copy; anything else falls back to the bundled photo so
// the PDF never waits on (or is blocked by) an unknown image host.
const thumbOf = (item) => {
  const src = sizedImage(imageOf(item), 's')
  return /^https:\/\/i\.imgur\.com\//.test(src) ? src : fallbackImage
}
const onThumbError = (e) => {
  if (!e.target.src.endsWith(fallbackImage)) e.target.src = fallbackImage
}

// The legend is always in both languages, so one printout serves every staff member.
const pick = (dict, path) => path.split('.').reduce((o, k) => o?.[k], dict) || ''
const both = (path) => ({ lo: pick(lo, path), en: pick(en, path) })
const legendTitle = computed(() => `${pick(lo, 'manual.legend.title')} · ${pick(en, 'manual.legend.title')}`)
const legend = computed(() => [
  { key: 'reheat', icon: careIcons.reheat, cls: 'ps-ok', ...both('manual.legend.reheat.canReheat') },
  { key: 'noreheat', icon: careIcons.reheat, slash: true, cls: 'ps-no-go', ...both('manual.legend.reheat.cannotReheat') },
  { key: 'time', icon: careIcons.time, ...both('manual.legend.reheat.reheatTime') },
  { key: 'fridge', icon: careIcons.fridge, ...both('manual.legend.storage.refrigerator') },
  { key: 'cold', icon: careIcons.cold, ...both('manual.legend.storage.coldTemperature') },
  { key: 'box', icon: careIcons.box, ...both('manual.legend.storage.storeInBox') },
  { key: 'air', icon: careIcons.airtight, slash: true, ...both('manual.legend.storage.keepAirtight') },
  { key: 'cakecase', icon: careIcons.cakeCase, ...both('manual.legend.storage.cakeDisplayCase') },
  { key: 'bakerycase', icon: careIcons.bakeryCase, ...both('manual.legend.display.bakeryCase') },
  { key: 'dome', icon: careIcons.dome, ...both('manual.legend.display.glassDome') },
  { key: 'moisture', icon: careIcons.moisture, slash: true, cls: 'ps-warn', ...both('manual.legend.precautions.avoidMoisture') },
  { key: 'sun', icon: careIcons.sun, slash: true, cls: 'ps-warn', ...both('manual.legend.precautions.avoidSunlight') },
  { key: 'temp', icon: careIcons.temperature, cls: 'ps-warn', ...both('manual.legend.precautions.temperatureSensitive') },
  { key: 'care', icon: careIcons.care, cls: 'ps-warn', ...both('manual.legend.precautions.handleWithCare') }
])
</script>

<style>
/* Not scoped: the same rules style the print sheet and the PDF pages. */
.ps-sheet {
  color: #111827;
  font-family: 'Noto Sans Lao', sans-serif;
  font-size: 8.5pt;
  line-height: 1.3;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.ps-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  font-size: 8pt;
}
.ps-brand {
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1.25;
}
.ps-logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
}
.ps-date {
  font-weight: 700;
}
.ps-title {
  margin: 4px 0 8px;
  text-align: center;
  font-size: 13pt;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.ps-table {
  width: 100%;
  border-collapse: collapse;
}
.ps-table th,
.ps-table td {
  border: 0.75pt solid #111827;
  padding: 3px 4px;
  text-align: center;
  vertical-align: middle;
}
.ps-table thead th {
  background: #dc2626;
  color: #fff;
  font-size: 7.5pt;
  font-weight: 700;
  line-height: 1.2;
}
.ps-table tbody tr {
  break-inside: avoid;
}
.ps-no {
  width: 24px;
  font-weight: 700;
}
.ps-name {
  width: 18%;
  font-weight: 700;
}
.ps-num {
  white-space: nowrap;
}
.ps-img {
  width: 46px;
  height: 46px;
  padding: 2px !important;
}
.ps-img img {
  display: block;
  width: 40px;
  height: 40px;
  margin: 0 auto;
  border-radius: 3px;
  object-fit: cover;
}
.ps-icons {
  --icon-bg: #fff;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 3px 5px;
  white-space: nowrap;
}
.ps-warn {
  flex-wrap: nowrap;
  gap: 3px;
}
.ps-sheet .app-icon {
  --icon-bg: #fff;
  font-size: 17px;
  color: #1f2937;
}
.ps-sheet .app-icon.ps-ok {
  color: #15803d;
}
.ps-sheet .app-icon.ps-no-go {
  color: #b91c1c;
}
.ps-sheet .ps-warn .app-icon,
.ps-sheet .app-icon.ps-warn {
  color: #c2410c;
}
.ps-spacer {
  height: 12mm;
  border: none !important;
}
.ps-legend {
  margin-top: 6mm;
  break-inside: avoid;
}
.ps-legend h2 {
  margin-bottom: 4px;
  font-size: 9.5pt;
  font-weight: 700;
}
.ps-legend ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px 24px;
}
.ps-legend li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ps-lo {
  display: block;
  font-weight: 700;
}
.ps-en {
  display: block;
  font-size: 7.5pt;
  color: #4b5563;
}
.ps-footer {
  text-align: center;
  font-size: 6.5pt;
  line-height: 1.35;
  color: #374151;
}
.ps-footer--fixed {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
}
.ps-footer--page {
  position: absolute;
  bottom: 14px;
  left: 30px;
  right: 30px;
}
.ps-page-no {
  position: absolute;
  right: 0;
  bottom: 0;
}
</style>
