<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Product Details Section -->
    <section class="py-12 md:py-16 bg-white overflow-hidden scroll-section opacity-0 translate-y-10 transition-all duration-700">
      <div class="container mx-auto px-4">
        <div class="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div>
            <div class="max-w-lg">
              <span class="text-red-600 font-semibold text-sm uppercase tracking-wider mb-6 block">
                {{ t('wholeBread.featuredProduct') }}
              </span>
              <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-gray-800 leading-tight">
                {{ t('wholeBread.title') }}
              </h2>
              <p class="text-gray-600 text-base md:text-lg mb-6 leading-relaxed">
                {{ t('wholeBread.description') }}
              </p>

              <!-- Features -->
              <div class="space-y-4 mb-8">
                <div class="flex items-center space-x-3">
                  <div class="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                    <AppIcon name="check" class="text-base text-red-600" />
                  </div>
                  <span class="text-gray-700">{{ t('wholeBread.feature1') }}</span>
                </div>
                <div class="flex items-center space-x-3">
                  <div class="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                    <AppIcon name="check" class="text-base text-red-600" />
                  </div>
                  <span class="text-gray-700">{{ t('wholeBread.feature2') }}</span>
                </div>
                <div class="flex items-center space-x-3">
                  <div class="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                    <AppIcon name="check" class="text-base text-red-600" />
                  </div>
                  <span class="text-gray-700">{{ t('wholeBread.feature3') }}</span>
                </div>
                <div class="flex items-center space-x-3">
                  <div class="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                    <AppIcon name="check" class="text-base text-red-600" />
                  </div>
                  <span class="text-gray-700">{{ t('wholeBread.feature4') }}</span>
                </div>
              </div>

              <!-- Nutrition Facts -->
              <!-- <div class="bg-gray-50 p-6 rounded-lg mb-8">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">{{ t('wholeBread.nutritionTitle') }}</h3>
                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span class="text-gray-600">{{ t('wholeBread.calories') }}</span>
                    <span class="font-semibold ml-2">80</span>
                  </div>
                  <div>
                    <span class="text-gray-600">{{ t('wholeBread.protein') }}</span>
                    <span class="font-semibold ml-2">4g</span>
                  </div>
                  <div>
                    <span class="text-gray-600">{{ t('wholeBread.fiber') }}</span>
                    <span class="font-semibold ml-2">3g</span>
                  </div>
                  <div>
                    <span class="text-gray-600">{{ t('wholeBread.wholeGrains') }}</span>
                    <span class="font-semibold ml-2">16g</span>
                  </div>
                </div>
              </div> -->

              <!-- Action Buttons -->
              <!-- <div class="flex flex-col sm:flex-row gap-4">
                <button
                  @click="$router.push('/contact-us')"
                  class="bg-red-800 hover:bg-red-900 text-white px-8 py-4 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  Order Now
                </button>
                <button
                  @click="$router.push('/products')"
                  class="border-2 border-red-800 text-red-800 hover:bg-red-800 hover:text-white px-8 py-4 rounded-lg font-semibold transition-all duration-300"
                >
                  View All Products
                </button>
              </div> -->
            </div>
          </div>

          <!-- Product Image -->
          <div class="flex justify-center">
            <div class="relative max-w-sm w-full">
              <div class="absolute inset-0 bg-gradient-to-r from-red-100 to-orange-100 rounded-2xl transform rotate-3 sm:rotate-6"></div>
              <img
                :src="wholeBreadImage"
                alt="Mild Choice Soft Bread"
                class="relative w-full object-cover rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Background / Our Story Section -->
    <section class="py-12 md:py-16 bg-white scroll-section opacity-0 translate-y-10 transition-all duration-700">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto text-center">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-800 mb-6">{{ t('wholeBread.backgroundTitle') }}</h2>
          <p class="text-gray-600 text-base md:text-lg leading-relaxed">
            {{ t('wholeBread.backgroundText') }}
          </p>
        </div>
      </div>
    </section>

    <!-- Our customers (edited in the admin) -->
    <CustomersSection :title="t('wholeBread.ourPartners')" />
  </div>
</template>

<script setup>
import wholeBreadImage from "@/assets/images/mild-choice.webp";

const { t } = useTranslation();


// Scroll animations
const { observeAllSections } = useScrollAnimation()

// Setup scroll animations on mount
onMounted(() => {
  observeAllSections()
})

// SEO
useHead({
  title: 'Whole Wheat Multigrain Bread - BakeryHouse | Nutritious & Delicious',
  meta: [
    {
      name: 'description',
      content: 'Discover our signature whole wheat multigrain bread - packed with nutrition, made with premium ingredients, and baked fresh daily at BakeryHouse.'
    },
    {
      property: 'og:title',
      content: 'Whole Wheat Multigrain Bread - Fresh & Nutritious'
    },
    {
      property: 'og:description',
      content: 'Our signature multigrain bread combines wholesome wheat with ancient grains, seeds, and nuts. Rich in fiber, protein, and baked fresh daily.'
    }
  ]
})
</script>

<style scoped>
.container {
  max-width: 1200px;
}

button {
  transition: all 0.3s ease;
}

button:hover {
  transform: translateY(-1px);
}
</style>