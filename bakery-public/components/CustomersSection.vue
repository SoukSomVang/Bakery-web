<template>
  <!-- Same look as the home "Latest News & Updates" section: heading, card size,
       full-width image, left-aligned text and a red action link. -->
  <section class="bg-gray-50 py-12 md:py-16" :aria-labelledby="headingId">
    <div class="container mx-auto px-4">
      <div class="mb-8 text-center md:mb-12">
        <h2 :id="headingId" class="mb-4 text-3xl font-bold text-gray-800 md:text-4xl">{{ title }}</h2>
        <p class="text-lg text-gray-600">{{ t('customers.subtitle') }}</p>
      </div>

      <AppCarousel
        :items="customers"
        :label="title"
        :prev-label="t('customers.previous')"
        :next-label="t('customers.next')"
        class="mx-auto max-w-6xl"
      >
        <template #default="{ item }">
          <component
            :is="item.link ? 'a' : 'div'"
            :href="item.link || undefined"
            :target="item.link ? '_blank' : undefined"
            :rel="item.link ? 'noopener noreferrer' : undefined"
            class="group flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800"
          >
            <div class="relative h-44 overflow-hidden bg-gray-100 sm:h-52">
              <img
                :src="item.logoUrl"
                :alt="item.name"
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <div class="flex flex-1 flex-col p-4 sm:p-6">
              <h3 class="mb-1 line-clamp-1 text-lg font-bold text-gray-800 sm:mb-2 sm:text-xl">{{ item.name }}</h3>
              <p v-if="hostOf(item.link)" class="mb-3 truncate text-sm text-gray-500 sm:mb-4">{{ hostOf(item.link) }}</p>
              <span
                v-if="item.link"
                class="mt-auto inline-flex items-center text-sm font-semibold text-red-600 transition-colors group-hover:text-red-700 sm:text-base"
              >
                {{ t('customers.visitWebsite') }}
                <AppIcon name="chevron_right" class="ml-1 text-lg transition-transform group-hover:translate-x-0.5 sm:ml-2 sm:text-xl" />
              </span>
            </div>
          </component>
        </template>
      </AppCarousel>
    </div>
  </section>
</template>

<script setup>
// Shared "Our customers" carousel (Home, About, Whole Bread). Content comes
// from the admin's Our Customers page via useCustomers().
const props = defineProps({
  title: { type: String, default: '' }
})
const { t } = useTranslation()
const { customers, load } = useCustomers()
const headingId = useId()
const title = computed(() => props.title || t('home.ourCustomers'))

// "treekoff.coffee" / "facebook.com" under the name, like the date on news cards.
const hostOf = (url) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : ''
  } catch {
    return ''
  }
}

onMounted(load)
</script>
