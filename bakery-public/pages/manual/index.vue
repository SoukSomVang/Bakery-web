<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header band -->
    <section class="bg-gradient-to-br from-red-900 via-red-800 to-red-900 text-white print:bg-none print:text-black">
      <div class="mx-auto max-w-[1200px] px-4 py-10 sm:py-14">
        <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div class="max-w-2xl">
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-red-200 print:text-red-800">BakeryHouse</p>
            <h1 class="mt-2 text-3xl font-bold leading-tight sm:text-4xl">{{ t('manual.title') }}</h1>
            <p class="mt-3 text-base text-red-100 sm:text-lg print:text-gray-700">{{ t('manual.intro') }}</p>
          </div>
          <button
            type="button"
            class="no-print inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-white px-5 font-semibold text-red-800 shadow-lg transition hover:bg-red-50 md:self-auto"
            @click="printPage"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
            </svg>
            {{ t('manual.print') }}
          </button>
        </div>
      </div>
    </section>

    <div class="mx-auto max-w-[1200px] px-4 py-6 sm:py-10">
      <!-- Toolbar -->
      <div class="no-print -mt-12 mb-6 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-gray-200/80 sm:-mt-16 sm:p-4" role="search">
        <div class="flex flex-col gap-3 md:flex-row md:items-center">
          <label for="manual-search" class="sr-only">{{ t('catalog.search') }}</label>
          <div class="relative flex-1">
            <svg class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m21 21-4.35-4.35M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z" />
            </svg>
            <input
              id="manual-search"
              v-model="searchQuery"
              type="search"
              :placeholder="t('manual.searchPlaceholder')"
              autocomplete="off"
              class="h-11 w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3 text-base outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/20"
            />
          </div>
          <div class="flex items-center gap-3">
            <label for="manual-sort" class="whitespace-nowrap text-sm font-medium text-gray-700">{{ t('catalog.sortBy') }}</label>
            <select
              id="manual-sort"
              v-model="sortKey"
              class="h-11 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-red-800 focus:ring-2 focus:ring-red-800/20 md:flex-none"
            >
              <option value="newest">{{ t('catalog.sortNewest') }}</option>
              <option value="az">{{ t('catalog.sortAz') }}</option>
              <option value="shelf">{{ t('manual.sortShelf') }}</option>
            </select>
          </div>
        </div>

        <!-- Type chips -->
        <div v-if="bakeryTypeNames.length" class="mt-3 flex flex-wrap gap-2" role="group" :aria-label="t('manual.allTypes')">
          <button
            v-for="chip in typeChips"
            :key="chip.value"
            type="button"
            :aria-pressed="selectedType === chip.value"
            class="min-h-[36px] rounded-full px-4 text-sm font-medium transition-colors"
            :class="selectedType === chip.value ? 'bg-red-800 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-800'"
            @click="selectedType = chip.value"
          >
            {{ chip.label }}
          </button>
        </div>
      </div>

      <!-- Error -->
      <div v-if="error" class="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-200" role="alert">
        <p class="text-red-700">{{ error }}</p>
        <button type="button" class="mt-4 rounded-lg bg-red-800 px-6 py-2.5 font-semibold text-white hover:bg-red-900" :disabled="loading" @click="fetchData">
          {{ loading ? t('common.retrying') : t('common.tryAgain') }}
        </button>
      </div>

      <!-- Loading -->
      <div v-else-if="loading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        <div v-for="i in 6" :key="i" class="h-72 animate-pulse rounded-2xl bg-white ring-1 ring-gray-200"></div>
      </div>

      <!-- Empty -->
      <div v-else-if="!sortedItems.length" class="py-16 text-center">
        <p class="text-xl text-gray-700">{{ t('manual.noItemsFound') }}</p>
        <button type="button" class="no-print mt-4 rounded-lg border border-gray-300 bg-white px-5 py-2 font-medium text-gray-800 hover:bg-gray-50" @click="clearFilter">
          {{ t('manual.clear') }}
        </button>
      </div>

      <template v-else>
        <p class="no-print mb-4 text-sm text-gray-600" aria-live="polite">
          {{ t('catalog.showingCount', { shown: visibleItems.length, total: sortedItems.length }) }}
        </p>

        <ul class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <li v-for="item in visibleItems" :key="item.id" class="print:break-inside-avoid">
            <article class="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200/80 transition hover:shadow-lg">
              <!-- Product -->
              <header class="flex items-center gap-4 border-b border-gray-100 p-4">
                <img
                  :src="getProductImageWithFallback(item)"
                  :alt="item.name"
                  loading="lazy"
                  class="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-gray-200 sm:h-20 sm:w-20"
                  @error="handleImageError"
                />
                <div class="min-w-0 flex-1">
                  <p class="text-[11px] font-semibold uppercase tracking-wide text-red-800">{{ capitalizeFirst(item.type) }}</p>
                  <h2 class="mt-0.5 font-semibold leading-snug text-gray-900">{{ item.name }}</h2>
                </div>
                <div class="shrink-0 rounded-xl bg-red-50 px-3 py-2 text-center" :title="t('manual.shelfLifeLabel')">
                  <div class="num text-2xl font-bold leading-none text-red-800">{{ shelfLife(item) }}</div>
                  <div class="mt-1 text-[11px] font-medium text-red-800">{{ t('manual.days') }}</div>
                </div>
              </header>

              <dl class="flex-1 divide-y divide-gray-100 text-sm">
                <!-- Reheat -->
                <div class="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:gap-3">
                  <dt class="shrink-0 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:w-28 sm:pt-1">{{ t('manual.reheatTitle') }}</dt>
                  <dd class="flex flex-1 flex-wrap items-center gap-2">
                    <template v-if="item.can_reheat">
                      <span class="chip chip-ok"><img :src="icons.oven" alt="" class="h-5 w-5" />{{ t('manual.legend.reheat.canReheat') }}</span>
                      <span v-if="item.reheat_temperature" class="chip">{{ item.reheat_temperature }}°C</span>
                      <span class="chip"><img :src="icons.clock" alt="" class="h-5 w-5" />{{ item.reheat_time_min || 5 }}–{{ item.reheat_time_max || 7 }} {{ t('manual.minutes') }}</span>
                    </template>
                    <span v-else class="chip"><img :src="icons.noHeat" alt="" class="h-5 w-5" />{{ t('manual.legend.reheat.cannotReheat') }}</span>
                  </dd>
                </div>

                <!-- Storage after closing -->
                <div class="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:gap-3">
                  <dt class="shrink-0 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:w-28 sm:pt-1">{{ t('manual.storageTitle') }}</dt>
                  <dd class="flex flex-1 flex-wrap gap-2">
                    <span v-for="s in storageOf(item)" :key="s.key" class="chip"><img :src="s.icon" alt="" class="h-5 w-5" />{{ s.label }}</span>
                    <span v-if="!storageOf(item).length" class="text-gray-400">—</span>
                  </dd>
                </div>

                <!-- Display -->
                <div class="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:gap-3">
                  <dt class="shrink-0 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:w-28 sm:pt-1">{{ t('manual.displayTitle') }}</dt>
                  <dd class="flex flex-1 flex-wrap gap-2">
                    <span v-for="d in displayOf(item)" :key="d.key" class="chip"><img :src="d.icon" alt="" class="h-5 w-5 rounded" />{{ d.label }}</span>
                    <span v-if="!displayOf(item).length" class="text-gray-400">—</span>
                  </dd>
                </div>

                <!-- Precautions -->
                <div class="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:gap-3">
                  <dt class="shrink-0 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:w-28 sm:pt-1">{{ t('manual.precautionsTitle') }}</dt>
                  <dd class="flex flex-1 flex-wrap gap-2">
                    <span v-for="p in precautionsOf(item)" :key="p.key" class="chip chip-warn"><img :src="p.icon" alt="" class="h-5 w-5" />{{ p.label }}</span>
                  </dd>
                </div>
              </dl>
            </article>
          </li>
        </ul>

        <div v-if="visibleItems.length < sortedItems.length" class="no-print mt-10 text-center">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-red-800 px-8 font-semibold text-white shadow-lg transition hover:bg-red-900"
            @click="pageSize += 12"
          >
            {{ t('catalog.showMore') }}
            <span class="rounded-full bg-white/20 px-2 py-0.5 text-xs">{{ sortedItems.length - visibleItems.length }}</span>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { describeError } from "../../../shared-configs/error-utils.js"
import { toMillis } from "../../../shared-configs/sort-utils.js"
import defaultImage from "~/assets/images/cake-section.jpeg"
import oven from "~/assets/images/icons/oven.png"
import noHeat from "~/assets/images/icons/no-heat.png"
import clock from "~/assets/images/icons/clock.png"
import fridge from "~/assets/images/icons/fridge.png"
import temperature from "~/assets/images/icons/temperature.png"
import lunchBox from "~/assets/images/icons/lunch-box.png"
import airSensitive from "~/assets/images/icons/air-sensitive.png"
import cakeCase from "~/assets/images/icons/cake-case.jpg"
import bakeryCase from "~/assets/images/icons/bakery-case.jpg"
import cover from "~/assets/images/icons/cover.png"
import warning from "~/assets/images/icons/warning.png"
import drop from "~/assets/images/icons/drop.png"
import sun from "~/assets/images/icons/sun.png"
import humidity from "~/assets/images/icons/humidity-sensor.png"

const { t } = useTranslation()

// Icons are imported so Vite bundles them (the old "/assets/..." paths 404'd).
const icons = { oven, noHeat, clock }

const STORAGE = [
  { key: "store_in_refrigerator", icon: fridge, label: () => t("manual.legend.storage.refrigerator") },
  { key: "store_at_cold_temperature", icon: temperature, label: () => t("manual.legend.storage.coldTemperature") },
  { key: "store_in_box", icon: lunchBox, label: () => t("manual.legend.storage.storeInBox") },
  { key: "keep_airtight", icon: airSensitive, label: () => t("manual.legend.storage.keepAirtight") },
  { key: "store_in_cake_display_case", icon: cakeCase, label: () => t("manual.legend.storage.cakeDisplayCase") }
]
const DISPLAY = [
  { key: "arrange_in_bakery_display_case", icon: bakeryCase, label: () => t("manual.legend.display.bakeryCase") },
  { key: "arrange_in_cake_display_case", icon: cakeCase, label: () => t("manual.legend.display.cakeCase") },
  { key: "arrange_in_glass_dome", icon: cover, label: () => t("manual.legend.display.glassDome") }
]

function capitalizeFirst(str) {
  if (!str) return ""
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// State
const loading = ref(true)
const error = ref(null)
const searchQuery = ref("")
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
  { value: "", label: t("manual.allTypes") },
  ...bakeryTypeNames.value.map((v) => ({ value: v, label: capitalizeFirst(v) }))
])

const shelfLife = (item) => Number(item.shelf_life_days || item.shelfLife) || 7

const sortedItems = computed(() => {
  const terms = searchQuery.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
  let items = bakeryItems.value.filter((item) => {
    if (selectedType.value && item.type !== selectedType.value) return false
    if (!terms.length) return true
    const hay = `${item.name || ""} ${item.type || ""} ${item.description || ""}`.toLowerCase()
    return terms.every((w) => hay.includes(w))
  })
  const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
  if (sortKey.value === "az") items = [...items].sort(byName)
  else if (sortKey.value === "shelf") items = [...items].sort((a, b) => shelfLife(a) - shelfLife(b) || byName(a, b))
  else items = [...items].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
  return items
})
const visibleItems = computed(() => sortedItems.value.slice(0, pageSize.value))

const has = (list, value) => Array.isArray(list) && list.includes(value)
const storageOf = (item) => STORAGE.filter((s) => has(item.storage_methods, s.key)).map((s) => ({ ...s, label: s.label() }))
const displayOf = (item) => DISPLAY.filter((d) => has(item.display_methods, d.key)).map((d) => ({ ...d, label: d.label() }))
const precautionsOf = (item) => [
  ...(item.avoid_moisture ? [{ key: "moisture", icon: drop, label: t("manual.legend.precautions.avoidMoisture") }] : []),
  ...(item.avoid_sunlight ? [{ key: "sun", icon: sun, label: t("manual.legend.precautions.avoidSunlight") }] : []),
  ...(item.temperature_sensitive ? [{ key: "temp", icon: humidity, label: t("manual.legend.precautions.temperatureSensitive") }] : []),
  { key: "care", icon: warning, label: t("manual.legend.precautions.handleWithCare") }
]

const getProductImageWithFallback = (item) =>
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

// Print the whole filtered list, not just the first page.
const printPage = async () => {
  const before = pageSize.value
  pageSize.value = sortedItems.value.length
  await nextTick()
  window.print()
  pageSize.value = before
}

watch([searchQuery, selectedType, sortKey], () => {
  pageSize.value = 12
})

onMounted(fetchData)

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
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  border-radius: 9999px;
  background: #f3f4f6;
  padding: 0.25rem 0.625rem 0.25rem 0.375rem;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: #1f2937;
}
.chip-ok {
  background: #f0fdf4;
  color: #15803d;
}
.chip-warn {
  background: #fffbeb;
  color: #92400e;
}
.num {
  font-variant-numeric: tabular-nums;
}

@media print {
  .no-print {
    display: none !important;
  }
  article {
    box-shadow: none !important;
  }
  :global(header),
  :global(footer) {
    display: none !important;
  }
}
</style>
