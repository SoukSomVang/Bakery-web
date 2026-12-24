<template>
  <section class="bg-gray-50 py-12 md:py-16" :aria-labelledby="headingId">
    <div class="mx-auto max-w-[1200px] px-4">
      <header class="mb-8 text-center md:mb-12">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-red-800">{{ t('customers.eyebrow') }}</p>
        <h2 :id="headingId" class="mt-2 text-3xl font-bold italic text-gray-900 md:text-4xl">{{ title }}</h2>
        <span class="mx-auto mt-4 block h-1 w-16 rounded-full bg-red-800" aria-hidden="true"></span>
      </header>

      <AppCarousel
        :items="customers"
        :label="title"
        :prev-label="t('customers.previous')"
        :next-label="t('customers.next')"
        item-class="basis-[calc(50%-8px)] sm:basis-[calc(33.333%-16px)] lg:basis-[calc(25%-18px)]"
      >
        <template #default="{ item }">
          <component
            :is="item.link ? 'a' : 'div'"
            :href="item.link || undefined"
            :target="item.link ? '_blank' : undefined"
            :rel="item.link ? 'noopener noreferrer' : undefined"
            class="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(127,29,29,0.06),0_8px_24px_-12px_rgba(127,29,29,0.18)] ring-1 ring-red-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(127,29,29,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800"
          >
            <!-- Same box for every logo: fixed ratio, logo fitted inside (never cropped) -->
            <div class="relative aspect-[4/3] w-full overflow-hidden border-b border-gray-100 bg-white">
              <img
                :src="item.logoUrl"
                :alt="item.name"
                loading="lazy"
                class="absolute inset-0 h-full w-full object-contain p-4 transition duration-500 group-hover:scale-105 sm:p-6"
              />
            </div>
            <!-- Same text block height on every card -->
            <div class="flex h-[76px] flex-col items-center justify-center px-3 text-center sm:h-[88px] sm:px-5">
              <h3 class="w-full truncate text-base font-bold text-gray-900 transition-colors group-hover:text-red-800 sm:text-lg" :title="item.name">{{ item.name }}</h3>
              <span class="mt-1 inline-flex items-center text-xs font-semibold text-red-700 sm:text-sm" :class="{ invisible: !item.link }">
                {{ t('common.visit') }}
                <AppIcon name="chevron_right" class="ml-0.5 text-base transition-transform group-hover:translate-x-0.5" />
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
onMounted(load)
</script>
