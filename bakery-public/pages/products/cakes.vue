<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Hero Section -->
    <section
      class="relative bg-cover bg-center h-[40vh] sm:h-[50vh] lg:h-[60vh]"
      :style="{
        backgroundImage: `url('${cakeImage}')`,
      }"
    >
      <div class="absolute inset-0 bg-black/50"></div>
      <div class="relative z-10 h-full flex items-center justify-center px-4">
        <div class="text-center text-white">
          <h1 class="text-4xl sm:text-5xl lg:text-7xl font-bold mb-4 italic">
            {{ t('cakes.title') }}
          </h1>
          <p class="text-lg sm:text-xl lg:text-2xl">{{ t('cakes.subtitle') }}</p>
        </div>
      </div>
    </section>

    <ProductCatalog
      type="cake"
      :title="t('cakes.allCakes')"
      :eyebrow="t('catalog.cakeEyebrow')"
      :search-placeholder="t('cakes.searchPlaceholder')"
    />
  </div>
</template>

<script setup>
import cakeImage from "@/assets/images/cake-section.jpeg"

const { t } = useTranslation()

useHead({
  title: 'Cakes - BakeryHouse | Fresh Baked Cakes',
  meta: [
    {
      name: 'description',
      content: 'Explore our delicious selection of fresh baked cakes including chocolate, vanilla, red velvet, and custom celebration cakes. Made daily with the finest ingredients.'
    },
    {
      property: 'og:title',
      content: 'Fresh Baked Cakes - BakeryHouse'
    },
    {
      property: 'og:description',
      content: 'Discover our amazing variety of cakes perfect for any occasion. Custom cakes, birthday cakes, and more available for order.'
    }
  ]
});
</script>
