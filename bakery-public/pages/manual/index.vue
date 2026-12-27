<template>
  <div class="min-h-screen bg-gray-50 print:min-h-0 print:bg-white">
    <!-- Photo hero, same style as the other pages (image + overlay + italic title) -->
    <section
      class="relative bg-cover bg-center print:hidden"
      :style="{ backgroundImage: `url('${heroImage}')` }"
    >
      <div class="absolute inset-0 bg-gradient-to-r from-red-950/90 via-red-900/80 to-red-900/40 print:hidden"></div>
      <div class="relative mx-auto max-w-[1200px] px-4 pb-24 pt-14 sm:pb-28 sm:pt-20 print:p-0">
        <div class="max-w-2xl text-white print:text-black">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-red-200 print:text-red-800">BakeryHouse</p>
          <h1 class="mt-3 text-4xl font-bold italic leading-tight sm:text-5xl lg:text-6xl">{{ t('manual.title') }}</h1>
          <span class="mt-5 block h-1 w-16 rounded-full bg-white/80 print:hidden" aria-hidden="true"></span>
          <p class="mt-5 text-base text-red-50/90 sm:text-lg print:text-gray-700">{{ t('manual.intro') }}</p>
        </div>
      </div>
    </section>

    <div class="mx-auto max-w-[1200px] px-4 pb-16 print:hidden">
      <!-- Toolbar overlapping the hero -->
      <div class="no-print relative z-10 -mt-14 mb-8 rounded-3xl bg-white p-4 shadow-xl ring-1 ring-red-900/10 sm:-mt-16 sm:p-5" role="search">
        <div class="flex flex-col gap-3 md:flex-row md:items-center">
          <label for="manual-search" class="sr-only">{{ t('catalog.search') }}</label>
          <div class="relative flex-1">
            <AppIcon name="search" class="pointer-events-none absolute left-3.5 top-1/2 text-xl -translate-y-1/2 text-red-800/60" />
            <input
              id="manual-search"
              v-model="searchQuery"
              type="search"
              :placeholder="t('manual.searchPlaceholder')"
              autocomplete="off"
              class="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-3 text-base outline-none transition focus:border-red-800 focus:bg-white focus:ring-2 focus:ring-red-800/15"
            />
          </div>
          <div class="flex items-center gap-3">
            <label for="manual-sort" class="whitespace-nowrap text-sm font-medium text-gray-600">{{ t('catalog.sortBy') }}</label>
            <select
              id="manual-sort"
              v-model="sortKey"
              class="h-12 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-medium outline-none focus:border-red-800 focus:bg-white focus:ring-2 focus:ring-red-800/15 md:flex-none"
            >
              <option value="newest">{{ t('catalog.sortNewest') }}</option>
              <option value="az">{{ t('catalog.sortAz') }}</option>
              <option value="shelf">{{ t('manual.sortShelf') }}</option>
            </select>
          </div>
          <button
            type="button"
            class="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-red-800 px-5 font-semibold text-white shadow-sm transition hover:bg-red-900"
            @click="printPage"
          >
            <AppIcon name="print" class="text-xl" />
            {{ t('manual.print') }}
          </button>
        </div>

        <!-- Type chips -->
        <div v-if="bakeryTypeNames.length" class="mt-4 flex flex-wrap items-center gap-2" role="group" :aria-label="t('manual.allTypes')">
          <button
            v-for="chip in typeChips"
            :key="chip.value"
            type="button"
            :aria-pressed="selectedType === chip.value"
            class="min-h-[38px] rounded-full px-4 text-sm font-semibold transition-colors"
            :class="selectedType === chip.value ? 'bg-red-800 text-white shadow-md' : 'bg-red-50 text-red-900 hover:bg-red-100'"
            @click="selectedType = chip.value"
          >
            {{ chip.label }}
            <span class="ml-1 opacity-70">{{ chip.count }}</span>
          </button>
        </div>
      </div>

      <!-- Error -->
      <div v-if="error" class="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-200" role="alert">
        <p class="text-red-700">{{ error }}</p>
        <button type="button" class="mt-4 rounded-full bg-red-800 px-6 py-2.5 font-semibold text-white hover:bg-red-900" :disabled="loading" @click="fetchData">
          {{ loading ? t('common.retrying') : t('common.tryAgain') }}
        </button>
      </div>

      <!-- Loading -->
      <div v-else-if="loading" class="grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        <div v-for="i in 6" :key="i" class="overflow-hidden rounded-3xl bg-white ring-1 ring-gray-200/70">
          <div class="h-44 animate-pulse bg-gray-100"></div>
          <div class="space-y-3 p-5"><div class="h-4 w-2/3 animate-pulse rounded bg-gray-100"></div><div class="h-3 w-full animate-pulse rounded bg-gray-100"></div><div class="h-3 w-5/6 animate-pulse rounded bg-gray-100"></div></div>
        </div>
      </div>

      <!-- Empty -->
      <div v-else-if="!sortedItems.length" class="py-16 text-center">
        <p class="text-xl text-gray-700">{{ t('manual.noItemsFound') }}</p>
        <button type="button" class="no-print mt-4 rounded-full border border-gray-300 bg-white px-5 py-2 font-medium text-gray-800 hover:bg-gray-50" @click="clearFilter">
          {{ t('manual.clear') }}
        </button>
      </div>

      <template v-else>
        <p class="no-print mb-5 text-sm text-gray-500" aria-live="polite">
          {{ t('catalog.showingCount', { shown: visibleItems.length, total: sortedItems.length }) }}
        </p>

        <ul class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <li v-for="item in visibleItems" :key="item.id" class="print:break-inside-avoid">
            <article class="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(127,29,29,0.06),0_8px_24px_-12px_rgba(127,29,29,0.18)] ring-1 ring-red-900/5 transition duration-300 hover:shadow-[0_18px_40px_-16px_rgba(127,29,29,0.3)]">
              <!-- Photo banner -->
              <div class="relative h-44 overflow-hidden bg-red-50 print:h-28">
                <img
                  :src="sizedImage(imageOf(item), 'l')"
                  :alt="item.name"
                  loading="lazy"
                  class="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                  @error="handleImageError"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
                <span class="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-800 shadow-sm backdrop-blur">
                  {{ capitalizeFirst(item.type) }}
                </span>
                <div class="absolute right-4 top-4 rounded-2xl bg-red-800 px-3 py-2 text-center text-white shadow-lg" :title="t('manual.shelfLifeLabel')">
                  <div class="text-2xl font-bold leading-none tabular-nums">{{ shelfLife(item) || 7 }}</div>
                  <div class="mt-0.5 text-xs font-semibold uppercase tracking-wide">{{ t('manual.days') }}</div>
                </div>
                <h2 class="absolute inset-x-4 bottom-3 text-xl font-bold italic leading-snug text-white drop-shadow">{{ item.name }}</h2>
              </div>

              <dl class="flex-1 divide-y divide-gray-100 text-sm">
                <!-- Reheat -->
                <div class="px-5 py-4">
                  <dt class="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <span class="h-1.5 w-1.5 rounded-full bg-red-800" aria-hidden="true"></span>{{ t('manual.reheatTitle') }}
                  </dt>
                  <dd class="flex flex-wrap gap-2">
                    <span class="chip" :class="reheat(item).ok ? 'chip-ok' : ''"><AppIcon :name="reheat(item).icon" :slash="reheat(item).slash" />{{ reheat(item).label }}</span>
                    <template v-if="reheat(item).ok">
                      <span v-if="reheat(item).temperature" class="chip">{{ reheat(item).temperature }}</span>
                      <span class="chip"><AppIcon :name="careIcons.time" />{{ reheat(item).time }}</span>
                    </template>
                  </dd>
                </div>

                <!-- Storage after closing -->
                <div class="px-5 py-4">
                  <dt class="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <span class="h-1.5 w-1.5 rounded-full bg-red-800" aria-hidden="true"></span>{{ t('manual.storageTitle') }}
                  </dt>
                  <dd class="flex flex-wrap gap-2">
                    <span v-for="s in storageOf(item)" :key="s.key" class="chip"><AppIcon :name="s.icon" :slash="s.slash" />{{ s.label }}</span>
                    <span v-if="!storageOf(item).length" class="text-gray-400">—</span>
                  </dd>
                </div>

                <!-- Display -->
                <div class="px-5 py-4">
                  <dt class="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <span class="h-1.5 w-1.5 rounded-full bg-red-800" aria-hidden="true"></span>{{ t('manual.displayTitle') }}
                  </dt>
                  <dd class="flex flex-wrap gap-2">
                    <span v-for="d in displayOf(item)" :key="d.key" class="chip"><AppIcon :name="d.icon" :slash="d.slash" />{{ d.label }}</span>
                    <span v-if="!displayOf(item).length" class="text-gray-400">—</span>
                  </dd>
                </div>

                <!-- Precautions -->
                <div class="px-5 py-4">
                  <dt class="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <span class="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true"></span>{{ t('manual.precautionsTitle') }}
                  </dt>
                  <dd class="flex flex-wrap gap-2">
                    <span v-for="p in precautionsOf(item)" :key="p.key" class="chip chip-warn"><AppIcon :name="p.icon" :slash="p.slash" />{{ p.label }}</span>
                  </dd>
                </div>
              </dl>
            </article>
          </li>
        </ul>

        <div v-if="visibleItems.length < sortedItems.length" class="no-print mt-12 text-center">
          <button
            type="button"
            class="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-red-800 px-8 font-semibold text-red-800 transition hover:bg-red-800 hover:text-white"
            @click="pageSize += 12"
          >
            {{ t('catalog.showMore') }}
            <span class="rounded-full bg-red-800/10 px-2 py-0.5 text-xs">{{ sortedItems.length - visibleItems.length }}</span>
          </button>
        </div>
      </template>
    </div>
    <!-- Print sheet: one table like the shop's paper manual (logo and date,
         title, red column headings, one row per product, icon legend, address
         on every page). Hidden on screen; printed instead of the cards. -->
    <section v-if="!loading && !error" class="print-sheet" aria-hidden="true">
      <div class="ps-top">
        <div class="ps-brand">
          <img :src="logoRed" alt="" class="ps-logo" />
          <div><strong>BakeryHouse</strong><br />Holding Company Limited</div>
        </div>
        <div class="ps-date">{{ isLao ? 'ວັນທີ' : 'Date' }}: {{ printDate }}</div>
      </div>
      <h1 class="ps-title">{{ t('manual.title') }}</h1>

      <table class="ps-table">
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
          <tr v-for="(item, i) in sortedItems" :key="item.id">
            <td class="ps-no">{{ i + 1 }}</td>
            <td class="ps-name">{{ item.name }}</td>
            <td class="ps-img">
              <img v-if="printThumbs" :src="sizedImage(imageOf(item), 's')" alt="" @error="handleImageError" />
            </td>
            <td class="ps-num">{{ shelfLife(item) || 7 }} {{ t('manual.days') }}</td>
            <td>
              <span class="ps-icons">
                <AppIcon :name="reheat(item).icon" :slash="reheat(item).slash" :class="reheat(item).ok ? 'ps-ok' : 'ps-no-go'" />
                <span v-if="reheat(item).ok && reheat(item).temperature">{{ reheat(item).temperature }}</span>
              </span>
            </td>
            <td>
              <span v-if="reheat(item).ok" class="ps-icons"><AppIcon :name="careIcons.time" />{{ reheat(item).time }}</span>
              <span v-else>-</span>
            </td>
            <td><span class="ps-icons"><AppIcon v-for="x in storageOf(item)" :key="x.key" :name="x.icon" :slash="x.slash" /></span></td>
            <td><span class="ps-icons"><AppIcon v-for="x in displayOf(item)" :key="x.key" :name="x.icon" :slash="x.slash" /></span></td>
            <td><span class="ps-icons ps-warn"><AppIcon v-for="x in precautionsOf(item)" :key="x.key" :name="x.icon" :slash="x.slash" /></span></td>
          </tr>
        </tbody>
        <!-- Keeps rows clear of the address printed at the foot of every page -->
        <tfoot><tr><td colspan="9" class="ps-spacer"></td></tr></tfoot>
      </table>

      <div class="ps-legend">
        <h2>{{ t('manual.legend.title') }}</h2>
        <ul>
          <li v-for="l in legend" :key="l.key"><AppIcon :name="l.icon" :slash="l.slash" :class="l.cls" />{{ l.label }}</li>
        </ul>
      </div>

      <div class="ps-footer">
        Address: Nongnieng Village, Xaysettha District, Vientiane Capital, Lao PDR<br />
        Support: 020 55221214 · https://bakery-house.org
      </div>
    </section>
  </div>
</template>

<script setup>
import { describeError } from "../../../shared-configs/error-utils.js"
import { toMillis } from "../../../shared-configs/sort-utils.js"
import heroImage from "~/assets/images/prop-image.jpeg"
import defaultImage from "~/assets/images/cake-section.jpeg"
import logoRed from "~/assets/images/logo/logo-red-640.webp"
import { careIcons } from "~/composables/useCareInfo"

const { t, isLao } = useTranslation()
const { shelfLife, reheat, storageOf, displayOf, precautionsOf } = useCareInfo()
const route = useRoute()

function capitalizeFirst(str) {
  if (!str) return ""
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// State (?q= pre-fills the search, e.g. from a product's quick view)
const loading = ref(true)
const error = ref(null)
const searchQuery = ref(typeof route.query.q === "string" ? route.query.q : "")
const selectedType = ref("")
const sortKey = ref("newest")
const pageSize = ref(12)
const bakeryItems = ref([])

const fetchData = async () => {
  if (!import.meta.client) return
  try {
    loading.value = true
    error.value = null
    const { getProductsByCakeAndBakeryTypes } = useProducts()
    bakeryItems.value = (await getProductsByCakeAndBakeryTypes()) || []
  } catch (err) {
    console.error("Error fetching bakery items:", err)
    error.value = `${t("products.loadFailed")}: ${describeError(err)}`
    bakeryItems.value = []
  } finally {
    loading.value = false
  }
}

const bakeryTypeNames = computed(() => {
  const types = new Set()
  bakeryItems.value.forEach((item) => item.type && types.add(item.type))
  return Array.from(types).sort()
})
const typeChips = computed(() => [
  { value: "", label: t("manual.allTypes"), count: bakeryItems.value.length },
  ...bakeryTypeNames.value.map((v) => ({
    value: v,
    label: capitalizeFirst(v),
    count: bakeryItems.value.filter((i) => i.type === v).length
  }))
])

const sortedItems = computed(() => {
  const terms = searchQuery.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const items = bakeryItems.value.filter((item) => {
    if (selectedType.value && item.type !== selectedType.value) return false
    if (!terms.length) return true
    const hay = `${item.name || ""} ${item.type || ""} ${item.description || ""}`.toLowerCase()
    return terms.every((w) => hay.includes(w))
  })
  const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
  if (sortKey.value === "az") return [...items].sort(byName)
  if (sortKey.value === "shelf") return [...items].sort((a, b) => (shelfLife(a) || 7) - (shelfLife(b) || 7) || byName(a, b))
  return [...items].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
})
const visibleItems = computed(() => sortedItems.value.slice(0, pageSize.value))

const imageOf = (item) =>
  (item?.imageUrl && item.imageUrl.trim()) ||
  (Array.isArray(item?.images) && item.images.find((img) => img && img.trim())) ||
  defaultImage

const handleImageError = (event) => {
  if (!event.target.src.endsWith(defaultImage)) event.target.src = defaultImage
}

const clearFilter = () => {
  searchQuery.value = ""
  selectedType.value = ""
}

// Printing uses the print sheet (every product in the current filter, as a
// table). Its thumbnails load only when printing, then we wait for them.
const printThumbs = ref(false)
const printDate = computed(() => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, "0")
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`
})
const legend = computed(() => [
  { key: "reheat", icon: careIcons.reheat, cls: "ps-ok", label: t("manual.legend.reheat.canReheat") },
  { key: "noreheat", icon: careIcons.reheat, slash: true, cls: "ps-no-go", label: t("manual.legend.reheat.cannotReheat") },
  { key: "time", icon: careIcons.time, label: t("manual.legend.reheat.reheatTime") },
  { key: "fridge", icon: careIcons.fridge, label: t("manual.legend.storage.refrigerator") },
  { key: "cold", icon: careIcons.cold, label: t("manual.legend.storage.coldTemperature") },
  { key: "box", icon: careIcons.box, label: t("manual.legend.storage.storeInBox") },
  { key: "air", icon: careIcons.airtight, slash: true, label: t("manual.legend.storage.keepAirtight") },
  { key: "cakecase", icon: careIcons.cakeCase, label: t("manual.legend.storage.cakeDisplayCase") },
  { key: "bakerycase", icon: careIcons.bakeryCase, label: t("manual.legend.display.bakeryCase") },
  { key: "dome", icon: careIcons.dome, label: t("manual.legend.display.glassDome") },
  { key: "moisture", icon: careIcons.moisture, slash: true, cls: "ps-warn", label: t("manual.legend.precautions.avoidMoisture") },
  { key: "sun", icon: careIcons.sun, slash: true, cls: "ps-warn", label: t("manual.legend.precautions.avoidSunlight") },
  { key: "temp", icon: careIcons.temperature, cls: "ps-warn", label: t("manual.legend.precautions.temperatureSensitive") },
  { key: "care", icon: careIcons.care, cls: "ps-warn", label: t("manual.legend.precautions.handleWithCare") }
])

const waitForPrintImages = async () => {
  await nextTick()
  const imgs = [...document.querySelectorAll(".print-sheet img")]
  const pending = imgs.filter((img) => !img.complete)
  if (!pending.length) return
  await Promise.race([
    Promise.all(pending.map((img) => new Promise((done) => {
      img.addEventListener("load", done, { once: true })
      img.addEventListener("error", done, { once: true })
    }))),
    new Promise((done) => setTimeout(done, 5000))
  ])
}

const printPage = async () => {
  printThumbs.value = true
  await waitForPrintImages()
  window.print()
}

// Ctrl/Cmd+P without the button: still switch the thumbnails on.
const onBeforePrint = () => { printThumbs.value = true }

watch([searchQuery, selectedType, sortKey], () => {
  pageSize.value = 12
})

onMounted(() => {
  fetchData()
  window.addEventListener("beforeprint", onBeforePrint)
})
onBeforeUnmount(() => window.removeEventListener("beforeprint", onBeforePrint))

useHead({
  title: "Product Manual - BakeryHouse | Complete Product Guide",
  meta: [
    {
      name: "description",
      content:
        "Comprehensive manual with detailed information about all our bakery products including storage, reheating instructions, and specifications."
    }
  ]
})
</script>

<style scoped>
.chip {
  --icon-bg: #f3f4f6;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  max-width: 100%;
  min-height: 2rem;
  /* Soft pill: fully round on one line, a tidy rounded box if a long label
     ever has to wrap on a very narrow phone. */
  border-radius: 1rem;
  background: #f3f4f6;
  padding: 0.3rem 0.8rem 0.3rem 0.5rem;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.25;
  color: #1f2937;
}
.chip :deep(.app-icon) {
  color: #991b1b;
}
.chip-ok {
  --icon-bg: #f0fdf4;
  background: #f0fdf4;
  color: #15803d;
}
.chip-ok :deep(.app-icon) {
  color: #15803d;
}
.chip-warn {
  --icon-bg: #fffbeb;
  background: #fffbeb;
  color: #92400e;
}
.chip-warn :deep(.app-icon) {
  color: #b45309;
}

.print-sheet {
  display: none;
}

@media print {
  @page {
    size: portrait;
    margin: 10mm 8mm;
  }
  .no-print {
    display: none !important;
  }
  :global(header),
  :global(footer),
  :global(#__nuxt .fixed) {
    display: none !important;
  }
  :global(html),
  :global(body) {
    background: #fff !important;
  }
  .print-sheet {
    display: block;
    color: #111827;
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
    table-layout: auto;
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
  .ps-icons :deep(.app-icon),
  .ps-legend :deep(.app-icon) {
    font-size: 17px;
    color: #1f2937;
  }
  .ps-table :deep(.app-icon.ps-ok),
  .ps-legend :deep(.app-icon.ps-ok) {
    color: #15803d;
  }
  .ps-table :deep(.app-icon.ps-no-go),
  .ps-legend :deep(.app-icon.ps-no-go) {
    color: #b91c1c;
  }
  .ps-warn :deep(.app-icon),
  .ps-legend :deep(.app-icon.ps-warn) {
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
    font-weight: 600;
  }
  .ps-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 6.5pt;
    line-height: 1.35;
    color: #374151;
  }
}
</style>
