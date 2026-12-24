<template>
  <section class="py-12 md:py-20" :aria-labelledby="`${type}-catalog-title`">
    <div class="mx-auto max-w-[1200px] px-4">
      <!-- Brand heading: eyebrow, italic title, red rule -->
      <header class="mb-8 md:mb-12 text-center">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-red-800">{{ eyebrow }}</p>
        <h2 :id="`${type}-catalog-title`" class="mt-2 text-3xl md:text-5xl font-bold italic text-gray-900">{{ title }}</h2>
        <span class="mx-auto mt-4 block h-1 w-16 rounded-full bg-red-800" aria-hidden="true"></span>
        <p class="mx-auto mt-4 max-w-xl text-sm text-gray-500 sm:text-base">{{ t('catalog.showcaseNote') }}</p>
      </header>

      <!-- Spotlight: newest product, shown large (hidden while searching) -->
      <article
        v-if="spotlight"
        class="group relative mb-10 grid overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(127,29,29,0.06),0_12px_32px_-16px_rgba(127,29,29,0.25)] ring-1 ring-red-900/5 md:grid-cols-2"
      >
        <div class="relative aspect-[4/3] overflow-hidden bg-red-50 md:aspect-auto md:min-h-[340px]">
          <img :src="imageOf(spotlight)" :alt="spotlight.name" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" @error="onImageError" />
          <span class="absolute left-4 top-4 rounded-full bg-red-800 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md">{{ t('catalog.spotlight') }}</span>
        </div>
        <div class="flex flex-col justify-center p-6 sm:p-10">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-red-800">{{ eyebrow }}</p>
          <h3 class="mt-2 text-2xl font-bold italic leading-tight text-gray-900 sm:text-4xl">{{ spotlight.name }}</h3>
          <p v-if="spotlight.description" class="mt-3 line-clamp-4 leading-relaxed text-gray-600">{{ spotlight.description }}</p>
          <ul v-if="highlights(spotlight).length" class="mt-5 flex flex-wrap gap-2">
            <li v-for="h in highlights(spotlight)" :key="h.key" class="flex items-center gap-1.5 rounded-full bg-red-50 py-1.5 pl-2.5 pr-3.5 text-sm font-medium text-red-900">
              <AppIcon :name="h.icon" class="text-lg text-red-800" />{{ h.label }}
            </li>
          </ul>
          <button type="button" class="mt-6 inline-flex min-h-[48px] items-center gap-2 self-start rounded-full bg-red-800 px-6 font-semibold text-white shadow-md transition hover:bg-red-900" @click="openDetails(spotlight)">
            {{ t('catalog.details') }}
            <AppIcon name="arrow_forward" class="text-lg" />
          </button>
        </div>
      </article>

      <!-- Toolbar -->
      <div
        v-if="!loading && !error && products.length"
        class="mb-8 flex flex-col gap-3 rounded-2xl bg-white/90 p-3 shadow-sm ring-1 ring-red-900/10 backdrop-blur sm:flex-row sm:items-center sm:p-4"
        role="search"
      >
        <label :for="`${type}-search`" class="sr-only">{{ t('catalog.search') }}</label>
        <div class="relative flex-1">
          <AppIcon name="search" class="pointer-events-none absolute left-3.5 top-1/2 text-xl -translate-y-1/2 text-red-800/60" />
          <input
            :id="`${type}-search`"
            v-model="searchQuery"
            type="search"
            :placeholder="searchPlaceholder"
            autocomplete="off"
            class="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-3 text-base outline-none transition focus:border-red-800 focus:bg-white focus:ring-2 focus:ring-red-800/15"
          />
        </div>
        <div class="flex items-center gap-3">
          <label :for="`${type}-sort`" class="whitespace-nowrap text-sm font-medium text-gray-600">{{ t('catalog.sortBy') }}</label>
          <select
            :id="`${type}-sort`"
            v-model="sortKey"
            class="h-12 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-medium outline-none transition focus:border-red-800 focus:bg-white focus:ring-2 focus:ring-red-800/15 sm:flex-none"
          >
            <option value="newest">{{ t('catalog.sortNewest') }}</option>
            <option value="oldest">{{ t('catalog.sortOldest') }}</option>
            <option value="az">{{ t('catalog.sortAz') }}</option>
            <option value="za">{{ t('catalog.sortZa') }}</option>
          </select>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4" aria-busy="true">
        <div v-for="i in 8" :key="i" class="overflow-hidden rounded-3xl bg-white ring-1 ring-gray-200/70">
          <div class="aspect-square animate-pulse bg-gray-100"></div>
          <div class="space-y-2 p-4"><div class="h-4 w-3/4 animate-pulse rounded bg-gray-100"></div><div class="h-3 w-1/2 animate-pulse rounded bg-gray-100"></div></div>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-200" role="alert">
        <p class="text-red-700">{{ error }}</p>
        <button type="button" class="mt-4 rounded-full bg-red-800 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-red-900" @click="load">
          {{ t('common.tryAgain') }}
        </button>
      </div>

      <!-- Empty -->
      <div v-else-if="!products.length" class="py-16 text-center">
        <p class="text-xl text-gray-700">{{ t('products.noProductsAvailable') }}</p>
        <p class="mt-2 text-gray-500">{{ t('products.checkBackLater') }}</p>
      </div>

      <div v-else-if="!results.length" class="py-16 text-center">
        <p class="text-xl text-gray-700">{{ t('products.noProductsFound') }}</p>
        <p class="mt-2 text-gray-500">{{ t('products.adjustSearch') }}</p>
        <button type="button" class="mt-4 rounded-full border border-gray-300 bg-white px-5 py-2 font-medium text-gray-800 hover:bg-gray-50" @click="searchQuery = ''">
          {{ t('catalog.clear') }}
        </button>
      </div>

      <!-- Products -->
      <template v-else>
        <p class="mb-5 text-sm text-gray-500" aria-live="polite">
          {{ t('catalog.showingCount', { shown: visible.length + (spotlight ? 1 : 0), total: results.length }) }}
        </p>
        <ul class="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          <li v-for="product in visible" :key="product.id">
            <article class="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(127,29,29,0.06),0_8px_24px_-12px_rgba(127,29,29,0.18)] ring-1 ring-red-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(127,29,29,0.35)]">
              <button
                type="button"
                class="absolute inset-0 z-10 rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
                :aria-label="`${t('catalog.details')}: ${product.name}`"
                @click="openDetails(product)"
              ></button>
              <div class="relative aspect-square overflow-hidden bg-red-50">
                <img
                  :src="imageOf(product)"
                  :alt="product.name"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
                  @error="onImageError"
                />
                <div class="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                <span
                  v-if="isNew(product)"
                  class="absolute left-3 top-3 rounded-full bg-red-800 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md"
                >{{ t('catalog.newBadge') }}</span>
                <span class="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-red-800 opacity-0 shadow-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden="true">
                  <AppIcon name="add" class="text-base" />
                </span>
              </div>

              <div class="flex flex-1 flex-col p-4 sm:p-5">
                <h3 class="line-clamp-2 text-[15px] font-bold leading-snug text-gray-900 transition-colors group-hover:text-red-800 sm:text-lg">
                  {{ product.name }}
                </h3>
                <p v-if="product.description" class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500 sm:text-sm">{{ product.description }}</p>

                <ul v-if="highlights(product).length" class="mt-auto flex flex-wrap gap-x-3 gap-y-1.5 border-t border-gray-100 pt-3 sm:pt-4">
                  <li v-for="h in highlights(product)" :key="h.key" class="flex items-center gap-1.5 text-xs font-medium text-gray-600 sm:text-xs">
                    <AppIcon :name="h.icon" :slash="h.slash" class="text-base text-red-800" />
                    {{ h.label }}
                  </li>
                </ul>
              </div>
            </article>
          </li>
        </ul>

        <div v-if="visible.length < gridItems.length" class="mt-12 text-center">
          <button
            type="button"
            class="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-red-800 px-8 font-semibold text-red-800 transition hover:bg-red-800 hover:text-white"
            @click="pageSize += 12"
          >
            {{ t('catalog.showMore') }}
            <span class="rounded-full bg-red-800/10 px-2 py-0.5 text-xs">{{ gridItems.length - visible.length }}</span>
          </button>
        </div>
      </template>

      <!-- Display only: where to taste them, not how to buy online -->
      <aside v-if="!loading && !error && products.length" class="mt-14 overflow-hidden rounded-3xl bg-gradient-to-br from-red-900 via-red-800 to-red-900 p-6 text-white shadow-lg sm:p-10">
        <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div class="max-w-xl">
            <h3 class="text-2xl font-bold italic sm:text-3xl">{{ t('catalog.visitTitle') }}</h3>
            <p class="mt-2 text-red-100">{{ t('catalog.visitText') }}</p>
          </div>
          <div class="flex flex-col gap-3 sm:flex-row">
            <NuxtLink to="/contact-us" class="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-red-800 shadow-md transition hover:bg-red-50">
              <AppIcon name="location_on" class="text-lg" />{{ t('catalog.findShop') }}
            </NuxtLink>
            <NuxtLink to="/manual" class="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-white/70 px-6 font-semibold text-white transition hover:bg-white/10">
              {{ t('catalog.fullCareGuide') }}<AppIcon name="arrow_forward" class="text-lg" />
            </NuxtLink>
          </div>
        </div>
      </aside>
    </div>

    <!-- Quick view -->
    <dialog
      ref="dialogEl"
      class="product-dialog m-auto w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      aria-labelledby="quickview-title"
      @click="onDialogClick"
      @close="selected = null"
    >
      <div v-if="selected" class="grid md:grid-cols-2">
        <div class="relative aspect-[4/3] bg-red-50 md:aspect-auto md:h-full">
          <img :src="imageOf(selected)" :alt="selected.name" class="h-full w-full object-cover" @error="onImageError" />
          <span v-if="isNew(selected)" class="absolute left-4 top-4 rounded-full bg-red-800 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md">{{ t('catalog.newBadge') }}</span>
        </div>
        <div class="flex max-h-[80vh] flex-col overflow-y-auto p-6 sm:p-8">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-red-800">{{ eyebrow }}</p>
              <h3 id="quickview-title" class="mt-1 text-2xl font-bold italic leading-tight text-gray-900">{{ selected.name }}</h3>
            </div>
            <button type="button" class="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900" :aria-label="t('catalog.close')" @click="closeDetails">
              <AppIcon name="close" class="text-xl" />
            </button>
          </div>
          <p v-if="selected.description" class="mt-3 leading-relaxed text-gray-600">{{ selected.description }}</p>

          <dl class="mt-6 grid grid-cols-2 gap-3">
            <div class="rounded-2xl bg-red-50 p-4">
              <dt class="text-xs font-semibold uppercase tracking-wide text-red-800/80">{{ t('manual.shelfLifeLabel') }}</dt>
              <dd class="mt-1 text-2xl font-bold text-red-800">{{ shelfLife(selected) || '—' }} <span class="text-sm font-medium">{{ t('manual.days') }}</span></dd>
            </div>
            <div class="rounded-2xl p-4" :class="reheat(selected).ok ? 'bg-green-50' : 'bg-gray-50'">
              <dt class="text-xs font-semibold uppercase tracking-wide text-gray-500">{{ t('manual.reheatTitle') }}</dt>
              <dd class="mt-1 flex items-center gap-2 font-semibold" :class="reheat(selected).ok ? 'text-green-800' : 'text-gray-700'">
                <AppIcon :name="reheat(selected).icon" :slash="reheat(selected).slash" class="text-2xl" :style="{ '--icon-bg': reheat(selected).ok ? '#f0fdf4' : '#f9fafb' }" />
                <span>{{ reheat(selected).label }}<span v-if="reheat(selected).ok" class="block text-xs font-medium">{{ [reheat(selected).temperature, reheat(selected).time].filter(Boolean).join(' · ') }}</span></span>
              </dd>
            </div>
          </dl>

          <div v-if="storageOf(selected).length" class="mt-5">
            <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">{{ t('manual.storageTitle') }}</p>
            <ul class="mt-2 flex flex-wrap gap-2">
              <li v-for="s in storageOf(selected)" :key="s.key" class="flex items-center gap-1.5 rounded-full bg-gray-100 py-1 pl-2 pr-3 text-sm text-gray-800" style="--icon-bg: #f3f4f6"><AppIcon :name="s.icon" :slash="s.slash" class="text-red-800" />{{ s.label }}</li>
            </ul>
          </div>

          <NuxtLink
            :to="{ path: '/manual', query: { q: selected.name } }"
            class="mt-auto inline-flex items-center gap-2 self-start pt-6 font-semibold text-red-800 transition-all hover:gap-3"
            @click="closeDetails"
          >
            {{ t('catalog.fullCareGuide') }}
            <AppIcon name="arrow_forward" class="text-base" />
          </NuxtLink>
        </div>
      </div>
    </dialog>
  </section>
</template>

<script setup>
import fallbackImage from '@/assets/images/cake-section.jpeg'
import { describeError, isRetryable } from '../../shared-configs/error-utils.js'
import { toMillis } from '../../shared-configs/sort-utils.js'

const props = defineProps({
  type: { type: String, required: true }, // bakeryItems.type: 'bakery' | 'cake'
  title: { type: String, required: true },
  eyebrow: { type: String, default: 'BakeryHouse' },
  searchPlaceholder: { type: String, default: '' }
})

const { t } = useTranslation()
const { shelfLife, reheat, storageOf, highlights } = useCareInfo()
const NEW_DAYS = 30

const products = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const sortKey = ref('newest')
const pageSize = ref(12)
const selected = ref(null)
const dialogEl = ref(null)

const load = async () => {
  if (!import.meta.client) return
  loading.value = true
  error.value = null
  const { getProductsByBakeryType } = useProducts()
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      products.value = (await getProductsByBakeryType(props.type)) || []
      break
    } catch (err) {
      if (attempt === 2 || !isRetryable(err)) {
        products.value = []
        error.value = `${t('products.loadFailed')}: ${describeError(err)}`
        break
      }
      await new Promise((r) => setTimeout(r, 1500))
    }
  }
  loading.value = false
}

const results = computed(() => {
  const terms = searchQuery.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const list = products.value.filter((p) => {
    if (!terms.length) return true
    const hay = `${p.name || ''} ${p.description || ''}`.toLowerCase()
    return terms.every((w) => hay.includes(w))
  })
  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' })
  const byDate = (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
  return [...list].sort(
    sortKey.value === 'az' ? byName
      : sortKey.value === 'za' ? (a, b) => byName(b, a)
      : sortKey.value === 'oldest' ? (a, b) => byDate(b, a)
      : byDate
  )
})

// Newest product is featured on top when nobody is searching and the list is long enough.
const spotlight = computed(() => {
  if (searchQuery.value.trim() || sortKey.value !== 'newest' || products.value.length < 5) return null
  return results.value[0] || null
})
const gridItems = computed(() => (spotlight.value ? results.value.slice(1) : results.value))
const visible = computed(() => gridItems.value.slice(0, pageSize.value))
watch([searchQuery, sortKey], () => { pageSize.value = 12 })

const imageOf = (p) =>
  (Array.isArray(p.images) && p.images.find(Boolean)) || p.imageUrl || p.image || fallbackImage

const onImageError = (e) => {
  if (!e.target.src.endsWith(fallbackImage)) e.target.src = fallbackImage
}

const isNew = (p) => {
  const ms = toMillis(p.createdAt)
  return ms > 0 && Date.now() - ms < NEW_DAYS * 86400000
}

// Quick view uses the native <dialog>: focus is trapped and Esc closes it.
const openDetails = async (product) => {
  selected.value = product
  await nextTick()
  dialogEl.value?.showModal()
}
const closeDetails = () => dialogEl.value?.close()
const onDialogClick = (e) => {
  if (e.target === dialogEl.value) closeDetails() // click on the backdrop
}

onMounted(load)
</script>

<style scoped>
.product-dialog[open] {
  animation: dialog-in 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.product-dialog[open]::backdrop {
  animation: backdrop-in 260ms ease-out;
}
@keyframes dialog-in {
  from { opacity: 0; transform: translateY(16px) scale(0.98); }
  to { opacity: 1; transform: none; }
}
@keyframes backdrop-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .product-dialog[open],
  .product-dialog[open]::backdrop {
    animation: none;
  }
}
</style>
