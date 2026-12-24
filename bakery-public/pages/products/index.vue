<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Hero Section -->
    <section
      class="relative bg-cover bg-center h-[40vh] sm:h-[50vh] lg:h-[60vh]"
      :style="{
        backgroundImage: `url('${productSectionImage}')`,
      }"
    >
      <div class="absolute inset-0 bg-black/50"></div>
      <div class="relative z-10 h-full flex items-center justify-center px-4">
        <div class="text-center text-white">
          <h1 class="text-4xl sm:text-5xl lg:text-7xl font-bold mb-4 italic">
            {{ t('products.ourBakery') }}
          </h1>
          <p class="text-lg sm:text-xl lg:text-2xl">{{ t('products.freshBaked') }}</p>
        </div>
      </div>
    </section>

    <ProductCatalog
      type="bakery"
      :title="t('products.allProducts')"
      :eyebrow="t('catalog.bakeryEyebrow')"
      :search-placeholder="t('products.searchPlaceholder')"
    />
  </div>
</template>

<script setup>
import productSectionImage from "@/assets/images/prop-image.jpeg"

const { t } = useTranslation()

useHead({
  title: 'Our Products - BakeryHouse | Fresh Baked Goods',
  meta: [
    {
      name: 'description',
      content: 'Explore our wide range of fresh baked products including artisan breads, custom cakes, pastries, and cookies. All made daily with the finest ingredients.'
    },
    {
      property: 'og:title',
      content: 'BakeryHouse Products - Fresh Breads, Cakes, Pastries & More'
    },
    {
      property: 'og:description',
      content: 'Discover our delicious selection of baked goods including croissants, artisan breads, custom cakes, and sweet treats. Order now for pickup or delivery.'
    }
  ]
});
</script>
