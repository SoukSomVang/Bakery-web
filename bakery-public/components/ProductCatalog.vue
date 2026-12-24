<template>
  <section class="py-10 md:py-16" :aria-labelledby="`${type}-catalog-title`">
    <div class="mx-auto max-w-[1200px] px-4">
      <div class="mb-6 md:mb-10 text-center">
        <p class="text-xs font-semibold uppercase tracking-[0.14em] text-red-800">{{ eyebrow }}</p>
        <h2 :id="`${type}-catalog-title`" class="mt-2 text-3xl md:text-4xl font-bold text-gray-900">{{ title }}</h2>
      </div>

      <!-- Toolbar: search + sort + count -->
      <div
        v-if="!loading && !error && products.length"
        class="mb-6 md:mb-8 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200/80 sm:flex-row sm:items-center sm:p-4"
        role="search"
      >
        <label :for="`${type}-search`" class="sr-only">{{ t('catalog.search') }}</label>
        <div class="relative flex-1">
          <svg class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m21 21-4.35-4.35M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z" />
          </svg>
          <input
            :id="`${type}-search`"
            v-model="searchQuery"
            type="search"
            :placeholder="searchPlaceholder"
            autocomplete="off"
            class="h-11 w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3 text-base outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/20"
          />
        </div>
        <div class="flex items-center gap-3">
          <label :for="`${type}-sort`" class="whitespace-nowrap text-sm font-medium text-gray-700">{{ t('catalog.sortBy') }}</label>
          <select
            :id="`${type}-sort`"
            v-model="sortKey"
            class="h-11 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/20 sm:flex-none"
          >
            <option value="newest">{{ t('catalog.sortNewest') }}</option>
            <option value="oldest">{{ t('catalog.sortOldest') }}</option>
            <option value="az">{{ t('catalog.sortAz') }}</option>
            <option value="za">{{ t('catalog.sortZa') }}</option>
          </select>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4" aria-busy="true">
        <SkeletonProductCard v-for="i in 8" :key="i" />
      </div>

      <!-- Error -->
      <div v-else-if="error" class="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-200" role="alert">
        <p class="text-red-700">{{ error }}</p>
        <button type="button" class="mt-4 rounded-lg bg-red-800 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-red-900" @click="load">
          {{ t('common.tryAgain') }}
        </button>
      </div>

      <!-- Empty catalogue -->
      <div v-else-if="!products.length" class="py-16 text-center">
        <p class="text-xl text-gray-700">{{ t('products.noProductsAvailable') }}</p>
        <p class="mt-2 text-gray-500">{{ t('products.checkBackLater') }}</p>
      </div>

      <!-- No search results -->
      <div v-else-if="!results.length" class="py-16 text-center">
        <p class="text-xl text-gray-700">{{ t('products.noProductsFound') }}</p>
        <p class="mt-2 text-gray-500">{{ t('products.adjustSearch') }}</p>
        <button type="button" class="mt-4 rounded-lg border border-gray-300 bg-white px-5 py-2 font-medium text-gray-800 hover:bg-gray-50" @click="searchQuery = ''">
          {{ t('catalog.clear') }}
        </button>
      </div>

      <!-- Products -->
      <template v-else>
        <p class="mb-4 text-sm text-gray-600" aria-live="polite">
          {{ t('catalog.showingCount', { shown: visible.length, total: results.length }) }}
        </p>
        <ul class="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          <li v-for="product in visible" :key="product.id">
            <article class="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div class="relative aspect-[4/3] overflow-hidden bg-gray-100">
                <img
                  :src="imageOf(product)"
                  :alt="product.name"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  @error="onImageError"
                />
                <span
                  v-if="isNew(product)"
                  class="absolute left-2 top-2 rounded-full bg-red-800 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow sm:left-3 sm:top-3"
                >{{ t('catalog.newBadge') }}</span>
              </div>

              <div class="flex flex-1 flex-col p-3 sm:p-4">
                <h3 class="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 transition-colors group-hover:text-red-800 sm:text-base">
                  {{ product.name }}
                </h3>
                <p v-if="product.description" class="mt-1 line-clamp-2 text-xs text-gray-600 sm:text-sm">{{ product.description }}</p>

                <ul v-if="facts(product).length" class="mt-3 flex flex-wrap gap-1.5">
                  <li
                    v-for="fact in facts(product)"
                    :key="fact"
                    class="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-800 sm:text-xs"
                  >{{ fact }}</li>
                </ul>

                <div class="mt-auto pt-4">
                <a
                  :href="orderLink(product)"
                  target="_blank"
                  rel="noopener"
                  class="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-red-800 px-3 text-sm font-semibold text-red-800 transition-colors hover:bg-red-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
                  :aria-label="`${t('catalog.orderWhatsapp')}: ${product.name}`"
                >
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2a10 10 0 0 0-8.66 15L2 22l5.12-1.32A10 10 0 1 0 12 2zm5.3 14.2c-.22.62-1.3 1.2-1.8 1.25-.46.05-1.04.07-1.68-.1a15.3 15.3 0 0 1-1.52-.56 11.9 11.9 0 0 1-4.6-4.06c-.36-.48-.86-1.28-.86-2.44s.6-1.73.82-1.96a.86.86 0 0 1 .62-.29h.45c.15 0 .34-.05.53.4.2.48.66 1.66.72 1.78.06.12.1.26.02.42-.08.16-.12.26-.24.4l-.36.42c-.12.12-.24.25-.1.49.14.24.62 1.02 1.33 1.65.92.82 1.69 1.07 1.93 1.19.24.12.38.1.52-.06.14-.16.6-.7.76-.94.16-.24.32-.2.54-.12.22.08 1.4.66 1.64.78.24.12.4.18.46.28.06.1.06.58-.16 1.2z" />
                  </svg>
                  <span class="sm:hidden">{{ t('catalog.order') }}</span>
                  <span class="hidden sm:inline">{{ t('catalog.orderWhatsapp') }}</span>
                </a>
                </div>
              </div>
            </article>
          </li>
        </ul>

        <div v-if="visible.length < results.length" class="mt-10 text-center">
          <button
            type="button"
            class="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-red-800 px-8 font-semibold text-white shadow-lg transition hover:bg-red-900 hover:shadow-xl"
            @click="pageSize += 12"
          >
            {{ t('catalog.showMore') }}
            <span class="rounded-full bg-white/20 px-2 py-0.5 text-xs">{{ results.length - visible.length }}</span>
          </button>
        </div>
      </template>
    </div>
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
// Same WhatsApp number as the site footer.
const WHATSAPP = '8562055221214'
const NEW_DAYS = 30

const products = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const sortKey = ref('newest')
const pageSize = ref(12)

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
  let list = products.value.filter((p) => {
    if (!terms.length) return true
    const hay = `${p.name || ''} ${p.description || ''}`.toLowerCase()
    return terms.every((w) => hay.includes(w))
  })
  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' })
  const byDate = (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
  list = [...list].sort(
    sortKey.value === 'az' ? byName
      : sortKey.value === 'za' ? (a, b) => byName(b, a)
      : sortKey.value === 'oldest' ? (a, b) => byDate(b, a)
      : byDate
  )
  return list
})

const visible = computed(() => results.value.slice(0, pageSize.value))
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

const facts = (p) => {
  const list = []
  const days = Number(p.shelf_life_days ?? p.shelfLife)
  if (days > 0) list.push(t('catalog.keepsDays', { n: days }))
  if (p.can_reheat) list.push(t('catalog.canReheat'))
  if (p.temperature_sensitive) list.push(t('catalog.keepCool'))
  return list
}

const orderLink = (p) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t('catalog.orderMessage', { name: p.name || '' }))}`

onMounted(load)
</script>
