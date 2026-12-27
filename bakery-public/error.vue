<template>
  <!-- Branded error page (404 and other errors) inside the normal site layout,
       so visitors keep the header, menu and footer. -->
  <NuxtLayout>
    <section class="flex min-h-[60vh] items-center bg-gray-50 px-4 py-20">
      <div class="mx-auto max-w-xl text-center">
        <p class="text-6xl font-bold text-red-800 sm:text-7xl">{{ is404 ? '404' : error?.statusCode || '' }}</p>
        <h1 class="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
          {{ is404 ? t('errorPage.title') : t('errorPage.genericTitle') }}
        </h1>
        <p class="mt-3 text-base text-gray-600 sm:text-lg">
          {{ is404 ? t('errorPage.text') : t('errorPage.genericText') }}
        </p>
        <button
          type="button"
          class="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-red-800 px-8 font-semibold text-white shadow-md transition hover:bg-red-900"
          @click="goHome"
        >
          <AppIcon name="chevron_left" class="text-xl" />
          {{ t('errorPage.home') }}
        </button>
      </div>
    </section>
  </NuxtLayout>
</template>

<script setup>
const props = defineProps({ error: { type: Object, default: null } })
const { t, currentLocale } = useTranslation()
const is404 = computed(() => Number(props.error?.statusCode) === 404)

useHead({
  htmlAttrs: { lang: computed(() => (currentLocale.value === 'lo' ? 'lo' : 'en')) },
  title: computed(() => `${is404.value ? t('errorPage.title') : t('errorPage.genericTitle')} - BakeryHouse`),
  meta: [{ name: 'robots', content: 'noindex' }]
})

const goHome = () => clearError({ redirect: '/' })
</script>
