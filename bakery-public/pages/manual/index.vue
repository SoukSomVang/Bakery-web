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
            class="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-red-800 px-5 font-semibold text-white shadow-sm transition hover:bg-red-900 disabled:cursor-wait disabled:opacity-70"
            :disabled="downloading || loading || !!error || !sortedItems.length"
            :aria-busy="downloading ? 'true' : undefined"
            @click="downloadPdf"
          >
            <AppIcon name="download" class="text-xl" />
            {{ downloading ? t('manual.downloading') : t('manual.download') }}
          </button>
        </div>

        <p v-if="downloadError" class="mt-3 text-sm font-medium text-red-700" role="alert">{{ downloadError }}</p>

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
                      <span v-if="reheat(item).time" class="chip"><AppIcon :name="careIcons.time" />{{ reheat(item).time }}</span>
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
    <!-- Paper-style sheet (components/ManualSheet.vue). Printed with
         Ctrl/Cmd+P instead of the cards; also measured to plan PDF pages. -->
    <section v-if="!loading && !error" ref="sheetEl" class="print-sheet" :class="{ 'is-measuring': measuring }" aria-hidden="true">
      <ManualSheet :items="sortedItems" :thumbs="printThumbs" :date="printDate" :footer="measuring ? 'none' : 'fixed'" />
    </section>

    <!-- PDF download: the sheet split into A4 pages, drawn off screen, each
         turned into an image and saved as one PDF file. -->
    <div v-if="pdfPages.length" ref="stageEl" class="pdf-stage" aria-hidden="true">
      <div v-for="(pg, n) in pdfPages" :key="n" class="pdf-page">
        <ManualSheet
          :items="sortedItems.slice(pg.from, pg.to)"
          :start="pg.from"
          :show-top="n === 0"
          :show-legend="pg.legend"
          thumbs
          :date="printDate"
          footer="page"
          :page-label="`${n + 1} / ${pdfPages.length}`"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { describeError } from "../../../shared-configs/error-utils.js"
import { toMillis } from "../../../shared-configs/sort-utils.js"
import heroImage from "~/assets/images/prop-image.jpeg"
import defaultImage from "~/assets/images/cake-section.jpeg"
import { careIcons } from "~/composables/useCareInfo"

const { t } = useTranslation()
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

// The paper-style sheet: printed with Ctrl/Cmd+P, and the source for the
// PDF download. Its photos load only when needed.
const printThumbs = ref(false)
const printDate = computed(() => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, "0")
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`
})
const onBeforePrint = () => { printThumbs.value = true }

// Waits until every photo has loaded, including the stand-in photo that
// replaces one that failed (it starts loading after the failure).
const waitForImages = async (root, deadline = Date.now() + 10000) => {
  for (;;) {
    await nextTick()
    const pending = [...(root?.querySelectorAll("img") || [])].filter((img) => !img.complete)
    if (!pending.length || Date.now() > deadline) return
    await Promise.race([
      Promise.all(pending.map((img) => new Promise((done) => {
        img.addEventListener("load", done, { once: true })
        img.addEventListener("error", done, { once: true })
      }))),
      new Promise((done) => setTimeout(done, Math.max(0, deadline - Date.now())))
    ])
    await new Promise((done) => setTimeout(done, 50)) // let @error swap the src
  }
}

// A4 at 96 dpi: 794 x 1123 px. Pages have 30px side and top margins and keep
// 56px at the bottom for the address line.
const PAGE = { width: 794, height: 1123, margin: 30, bottom: 56 }
const sheetEl = ref(null)
const stageEl = ref(null)
const measuring = ref(false)
const pdfPages = ref([])
const downloading = ref(false)
const downloadError = ref("")

// Split the rows into pages without cutting a row, using the real row heights.
const planPages = () => {
  const sheet = sheetEl.value
  const top = sheet.getBoundingClientRect().top
  const table = sheet.querySelector(".ps-table")
  const head = sheet.querySelector(".ps-table thead")
  const legend = sheet.querySelector(".ps-legend")
  const rows = [...sheet.querySelectorAll(".ps-row")].map((r) => r.getBoundingClientRect().height)
  const topH = table ? table.getBoundingClientRect().top - top : 0
  const headH = head ? head.getBoundingClientRect().height : 0
  const legendH = legend ? legend.getBoundingClientRect().height + 24 : 0
  const room = PAGE.height - PAGE.margin - PAGE.bottom

  const pages = []
  let from = 0
  let used = topH + headH
  rows.forEach((h, i) => {
    if (used + h > room && i > from) {
      pages.push({ from, to: i, legend: false })
      from = i
      used = headH
    }
    used += h
  })
  pages.push({ from, to: rows.length, legend: used + legendH <= room })
  if (!pages[pages.length - 1].legend) pages.push({ from: rows.length, to: rows.length, legend: true })
  return pages
}

const downloadPdf = async () => {
  if (downloading.value) return
  downloading.value = true
  downloadError.value = ""
  try {
    const libs = Promise.all([import("jspdf"), import("html2canvas-pro")])
    printThumbs.value = true
    measuring.value = true
    await waitForImages(sheetEl.value)
    pdfPages.value = planPages()
    measuring.value = false
    await waitForImages(stageEl.value)
    if (document.fonts?.ready) await document.fonts.ready

    const [{ jsPDF }, { default: html2canvas }] = await libs
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true })
    const pages = [...stageEl.value.querySelectorAll(".pdf-page")]
    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i], {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        width: PAGE.width,
        height: PAGE.height,
        windowWidth: PAGE.width
      })
      if (i > 0) pdf.addPage()
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, 297)
      canvas.width = canvas.height = 0 // free memory on phones
    }
    // Save through a download link: a real download on phones too, instead of
    // the PDF replacing the page (what jsPDF's save() does on iPhone).
    const url = URL.createObjectURL(pdf.output("blob"))
    const link = document.createElement("a")
    link.href = url
    link.download = `BakeryHouse-Manual-${printDate.value.split("/").reverse().join("-")}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  } catch (err) {
    console.error("PDF download failed:", err)
    downloadError.value = t("manual.downloadFailed")
  } finally {
    measuring.value = false
    pdfPages.value = []
    downloading.value = false
  }
}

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
/* Shown off screen, at the PDF page's content width, to measure the rows. */
.print-sheet.is-measuring {
  display: block;
  position: fixed;
  top: 0;
  left: -10000px;
  width: 734px;
}
.pdf-stage {
  position: fixed;
  top: 0;
  left: -10000px;
}
.pdf-page {
  position: relative;
  box-sizing: border-box;
  width: 794px;
  height: 1123px;
  overflow: hidden;
  padding: 30px 30px 0;
  background: #fff;
}

@media print {
  @page {
    size: portrait;
    margin: 10mm 8mm;
  }
  .no-print,
  .pdf-stage {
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
  }
}
</style>
