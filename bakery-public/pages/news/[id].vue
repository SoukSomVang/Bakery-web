<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Loading State -->
    <div v-if="loading" class="container mx-auto px-4 py-16">
      <div class="animate-pulse">
        <div class="h-8 bg-gray-300 rounded w-3/4 mb-4"></div>
        <div class="h-4 bg-gray-300 rounded w-1/4 mb-8"></div>
        <div class="h-56 sm:h-96 bg-gray-300 rounded mb-8"></div>
        <div class="space-y-3">
          <div class="h-4 bg-gray-300 rounded"></div>
          <div class="h-4 bg-gray-300 rounded"></div>
          <div class="h-4 bg-gray-300 rounded w-5/6"></div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="container mx-auto px-4 py-16">
      <div class="bg-red-50 border border-red-200 rounded-lg p-6 sm:p-8 text-center">
        <h2 class="text-2xl font-bold text-red-800 mb-4">
          {{ error === 'not-found' ? t('news.notFoundTitle') : t('news.error') }}
        </h2>
        <p class="text-red-700 mb-6">
          {{ error === 'not-found' ? t('news.notFoundText') : t('news.loadFailedText') }}
        </p>
        <NuxtLink
          to="/news"
          class="inline-flex min-h-[44px] items-center bg-red-800 hover:bg-red-900 text-white px-6 py-3 rounded-lg transition-colors"
        >
          {{ t('news.backToNews') }}
        </NuxtLink>
      </div>
    </div>

    <!-- News Content -->
    <article v-else-if="newsItem" class="container mx-auto px-4 py-8 md:py-16">
      <!-- Article Header -->
      <header class="mb-8">
        <h1 class="text-2xl sm:text-3xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
          {{ displayTitle }}
        </h1>

        <!-- Meta Information -->
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:text-base text-gray-600">
          <div v-if="newsItem.publishedAt" class="flex items-center">
            <AppIcon name="calendar_today" class="text-xl mr-2" />
            <time :datetime="formatDate(newsItem.publishedAt)">
              {{ formatDate(newsItem.publishedAt) }}
            </time>
          </div>

          <div v-if="newsItem.author" class="flex items-center">
            <AppIcon name="person" class="text-xl mr-2" />
            <span>{{ newsItem.author }}</span>
          </div>

          <div v-if="newsItem.category" class="flex items-center">
            <span class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
              {{ newsItem.category }}
            </span>
          </div>
        </div>
      </header>

      <!-- Featured Image -->
      <div v-if="newsItem.imageUrl || (newsItem.images && newsItem.images.length > 0)" class="mb-8">
        <!-- Single Image -->
        <button
          v-if="!newsItem.images || newsItem.images.length === 1"
          type="button"
          class="block w-full rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
          :aria-label="t('news.openImage', { n: 1 })"
          @click="openImageModal(newsItem.imageUrl || newsItem.images[0])"
        >
          <img
            :src="sizedImage(newsItem.imageUrl || newsItem.images[0], 'h')"
            :alt="displayTitle"
            class="w-full h-auto max-h-[600px] object-cover rounded-lg shadow-xl"
          />
        </button>

        <!-- Multiple Images Gallery -->
        <div v-else class="space-y-4">
          <!-- Main/Featured Image -->
          <button
            type="button"
            class="block w-full rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
            :aria-label="t('news.openImage', { n: 1 })"
            @click="openImageModal(newsItem.images[0])"
          >
            <img
              :src="sizedImage(newsItem.images[0], 'h')"
              :alt="displayTitle"
              class="w-full h-auto max-h-[800px] object-cover rounded-lg shadow-xl"
            />
          </button>

          <!-- Additional Images Grid (shows first 2, +N overlay on the 2nd if more) -->
          <div class="grid grid-cols-2 gap-2 sm:gap-4">
            <button
              v-for="(image, index) in newsItem.images.slice(1, 3)"
              :key="index"
              type="button"
              class="relative block cursor-pointer group rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
              :aria-label="index === 1 && hiddenImageCount > 0 ? t('news.viewAll') : t('news.openImage', { n: index + 2 })"
              @click="index === 1 && hiddenImageCount > 0 ? openGalleryModal() : openImageModal(image)"
            >
              <img
                :src="sizedImage(image, 'l')"
                :alt="`${displayTitle} - Image ${index + 2}`"
                class="w-full h-40 sm:h-64 md:h-[350px] object-cover rounded-lg shadow-lg group-hover:shadow-xl transition-shadow"
              />

              <!-- "+N more" overlay on the second tile when extra images exist -->
              <div
                v-if="index === 1 && hiddenImageCount > 0"
                class="absolute inset-0 bg-black/60 group-hover:bg-black/70 rounded-lg flex flex-col items-center justify-center text-white transition-colors"
              >
                <span class="text-3xl sm:text-5xl font-bold leading-none">+{{ hiddenImageCount }}</span>
                <span class="mt-1 sm:mt-2 text-xs sm:text-sm font-medium uppercase tracking-wider">
                  {{ t('news.viewAll') }}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Article Content -->
      <div class="prose prose-lg max-w-none">
        <div class="bg-white rounded-lg shadow-sm p-5 sm:p-8 mb-8">
          <div class="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {{ displayContent }}
          </div>
        </div>

        <!-- Tags -->
        <div v-if="newsItem.tags && newsItem.tags.length > 0" class="mb-8">
          <h3 class="text-lg font-semibold text-gray-900 mb-3">{{ t('news.tags') }}</h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="tag in newsItem.tags"
              :key="tag"
              class="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
            >
              #{{ tag }}
            </span>
          </div>
        </div>
      </div>

      <!-- Back Button -->
      <div class="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-gray-200">
        <button
          @click="goBack"
          class="inline-flex min-h-[44px] items-center text-red-800 hover:text-red-900 font-semibold transition-colors"
        >
          <AppIcon name="chevron_left" class="text-xl mr-2" />
          {{ t('news.backToNews') }}
        </button>
      </div>
    </article>

    <!-- Gallery Modal (all images in a grid) -->
    <div
      v-if="showGalleryModal"
      class="fixed inset-0 bg-black/95 z-40 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      :aria-label="t('news.allImages')"
      @click.self="closeGalleryModal"
    >
      <div class="container mx-auto px-4 py-8">
        <div class="flex justify-between items-center mb-6 sticky top-0 bg-black/95 py-3">
          <h3 class="text-white text-lg sm:text-xl font-bold">
            {{ t('news.allImages') }}
            <span class="text-gray-400 font-normal">({{ newsItem?.images?.length || 0 }})</span>
          </h3>
          <button
            ref="galleryCloseEl"
            type="button"
            @click="closeGalleryModal"
            class="flex h-11 w-11 items-center justify-center rounded-full text-white hover:text-gray-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            :aria-label="t('news.close')"
          >
            <AppIcon name="close" class="text-[32px]" />
          </button>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
          <button
            v-for="(image, index) in newsItem?.images || []"
            :key="index"
            type="button"
            class="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            :aria-label="t('news.openImage', { n: index + 1 })"
            @click="openImageModal(image)"
          >
            <img
              :src="sizedImage(image, 'l')"
              alt=""
              class="w-full h-32 sm:h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
              loading="lazy"
            />
          </button>
        </div>
      </div>
    </div>

    <!-- Image Modal -->
    <div
      v-if="showImageModal"
      class="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="displayTitle"
      @click="closeImageModal"
    >
      <div class="relative max-w-7xl max-h-full">
        <button
          ref="imageCloseEl"
          type="button"
          @click="closeImageModal"
          class="absolute top-2 right-2 sm:-top-12 sm:right-0 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 sm:bg-transparent text-white hover:text-gray-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          :aria-label="t('news.close')"
        >
          <AppIcon name="close" class="text-[32px]" />
        </button>
        <img
          :src="sizedImage(selectedImage, 'h')"
          :alt="displayTitle"
          class="max-w-full max-h-[90vh] object-contain rounded-lg"
          @click.stop
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const { currentLocale, t } = useTranslation()

const isEn = computed(() => currentLocale.value === 'en')
const displayTitle = computed(() =>
  isEn.value && newsItem.value?.titleEn ? newsItem.value.titleEn : newsItem.value?.title
)
const displayContent = computed(() =>
  isEn.value && newsItem.value?.contentEn ? newsItem.value.contentEn : newsItem.value?.content
)

const goBack = () => {
  if (import.meta.client && window.history.length > 1) {
    router.back()
  } else {
    router.push('/news')
  }
}

const newsItem = ref(null)
const loading = ref(true)
const error = ref(null)
const showImageModal = ref(false)
const selectedImage = ref(null)
const showGalleryModal = ref(false)
const imageCloseEl = ref(null)
const galleryCloseEl = ref(null)
let returnFocusEl = null

// Count of additional images beyond the 2 shown in the preview grid (images[1] + images[2]).
// images[0] is the main featured image, so additional = images.length - 1, preview shows 2 of them.
const hiddenImageCount = computed(() => {
  const total = newsItem.value?.images?.length || 0
  return total > 3 ? total - 3 : 0
})

// Image modal functions
// Viewers: focus moves to their close button, Esc closes the top one, and
// focus returns to the photo that opened them.
const openImageModal = async (image) => {
  if (!showGalleryModal.value) returnFocusEl = document.activeElement
  selectedImage.value = image
  showImageModal.value = true
  await nextTick()
  imageCloseEl.value?.focus()
}

const closeImageModal = () => {
  showImageModal.value = false
  selectedImage.value = null
  if (showGalleryModal.value) nextTick(() => galleryCloseEl.value?.focus())
  else returnFocusEl?.focus?.()
}

const openGalleryModal = async () => {
  returnFocusEl = document.activeElement
  showGalleryModal.value = true
  await nextTick()
  galleryCloseEl.value?.focus()
}

const closeGalleryModal = () => {
  showGalleryModal.value = false
  returnFocusEl?.focus?.()
}

const onKeydown = (e) => {
  if (e.key !== 'Escape') return
  if (showImageModal.value) closeImageModal()
  else if (showGalleryModal.value) closeGalleryModal()
}

// Get news composable (client-side only)
let getNewsById
if (import.meta.client) {
  const { getNewsById: fetchNews } = useNews()
  getNewsById = fetchNews
} else {
  getNewsById = async () => null
}

// Format date helper
const formatDate = (date) => {
  if (!date) return ''
  const d = date.toDate ? date.toDate() : new Date(date)
  return d.toLocaleDateString(currentLocale.value === 'en' ? 'en-US' : 'lo-LA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Page title and description follow the article and the chosen language.
useHead({
  title: computed(() => (newsItem.value ? `${displayTitle.value} - BakeryHouse` : 'News - BakeryHouse'))
})
useSeoMeta({
  description: computed(() => {
    const n = newsItem.value
    if (!n) return undefined
    const summary = isEn.value && n.summaryEn ? n.summaryEn : n.summary
    return summary || String(displayContent.value || '').substring(0, 160)
  }),
  ogTitle: computed(() => displayTitle.value),
  ogImage: computed(() => newsItem.value?.imageUrl || newsItem.value?.images?.[0] || undefined)
})

// Load news data
onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  try {
    newsItem.value = await getNewsById(route.params.id)
  } catch (err) {
    console.error('Failed to load news:', err)
    error.value = err?.code === 'news/not-found' ? 'not-found' : 'failed'
  } finally {
    loading.value = false
  }
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.prose {
  max-width: 100%;
}

.prose img {
  border-radius: 0.5rem;
  margin: 2rem 0;
}

.prose h1,
.prose h2,
.prose h3 {
  color: #1f2937;
  font-weight: 700;
}

.prose p {
  margin-bottom: 1.5rem;
  line-height: 1.8;
}

.prose a {
  color: #991b1b;
  text-decoration: underline;
}

.prose a:hover {
  color: #7f1d1d;
}
</style>
