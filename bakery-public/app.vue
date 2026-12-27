<template>
  <div>
    <!-- Thin red progress bar while a page is loading. -->
    <NuxtLoadingIndicator color="#991b1b" :height="3" :throttle="150" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup>
// Each page names its own address as canonical (not always the home page), and
// the page language follows the chosen locale so screen readers use the right
// voice for Lao.
const route = useRoute()
const { currentLocale } = useTranslation()
const canonicalPath = (path) => (path === '/' ? '/' : path.replace(/\/+$/, ''))
useHead({
  htmlAttrs: { lang: computed(() => (currentLocale.value === 'lo' ? 'lo' : 'en')) },
  link: [{ rel: 'canonical', href: computed(() => `https://bakery-house.org${canonicalPath(route.path)}`) }],
  meta: [{ property: 'og:url', content: computed(() => `https://bakery-house.org${canonicalPath(route.path)}`) }]
})

// Global error handler for iOS debugging
if (import.meta.client) {
  // Catch and log all errors
  window.addEventListener('error', (event) => {
    console.error('Global error caught:', event.error)
    console.error('Error message:', event.message)
    console.error('Error filename:', event.filename)
    console.error('Error line:', event.lineno)
  })

  // Catch unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason)
  })

  console.log('🚀 App initialized on client')
  console.log('User Agent:', navigator.userAgent)
  console.log('Platform:', navigator.platform)
}
</script>
