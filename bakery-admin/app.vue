<template>
  <NuxtPage v-if="$route.path === '/login'" />
  <div v-else class="min-h-dvh bg-cream-100 lg:flex">
    <a href="#main" class="skip-link">Skip to content</a>

    <!-- Mobile top bar -->
    <header class="lg:hidden sticky top-0 z-sticky flex items-center justify-between bg-white/95 backdrop-blur border-b border-cream-300 px-4 py-2">
      <NuxtLink to="/" class="flex items-center gap-2" aria-label="Dashboard">
        <img :src="logo" alt="BakeryHouse" class="h-10 w-10" width="40" height="40" />
        <span class="font-semibold text-gray-900">Admin</span>
      </NuxtLink>
      <button
        type="button"
        class="btn-ghost px-3"
        :aria-expanded="menuOpen"
        aria-controls="admin-sidebar"
        aria-label="Open menu"
        @click="menuOpen = true"
      >
        <i class="mdi mdi-menu text-2xl" aria-hidden="true"></i>
      </button>
    </header>

    <!-- Backdrop (mobile) -->
    <Transition name="fade">
      <div
        v-if="menuOpen"
        class="lg:hidden fixed inset-0 z-overlay bg-gray-900/50"
        aria-hidden="true"
        @click="menuOpen = false"
      ></div>
    </Transition>

    <!-- Sidebar -->
    <aside
      id="admin-sidebar"
      class="fixed inset-y-0 left-0 z-modal w-72 bg-white border-r border-cream-300 flex flex-col transition-transform duration-slow lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:translate-x-0 lg:z-auto"
      :class="menuOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'"
      aria-label="Admin navigation"
    >
      <div class="flex items-center justify-between px-5 py-4 border-b border-cream-200">
        <NuxtLink to="/" class="flex items-center gap-3">
          <img :src="logo" alt="" class="h-12 w-12" width="48" height="48" />
          <div class="leading-tight">
            <p class="font-bold text-gray-900">BakeryHouse</p>
            <p class="text-xs font-medium text-primary-800">Admin panel</p>
          </div>
        </NuxtLink>
        <button type="button" class="lg:hidden btn-ghost px-2" aria-label="Close menu" @click="menuOpen = false">
          <i class="mdi mdi-close text-xl" aria-hidden="true"></i>
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <p class="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Content</p>
        <template v-for="item in visibleNav" :key="item.to">
          <NuxtLink
            :to="item.to"
            class="nav-item"
            :class="{ active: isActive(item) }"
            :aria-current="isActive(item) ? 'page' : undefined"
          >
            <i :class="['mdi', item.icon, 'text-xl']" aria-hidden="true"></i>
            <span>{{ item.label }}</span>
          </NuxtLink>
        </template>

        <template v-if="isSuperAdmin">
          <p class="px-3 pt-5 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Settings</p>
          <NuxtLink
            to="/users"
            class="nav-item"
            :class="{ active: $route.path.startsWith('/users') }"
            :aria-current="$route.path.startsWith('/users') ? 'page' : undefined"
          >
            <i class="mdi mdi-account-key text-xl" aria-hidden="true"></i>
            <span>Users &amp; Roles</span>
          </NuxtLink>
        </template>
      </nav>

      <!-- Signed-in user, kept apart from the navigation -->
      <div class="border-t border-cream-200 p-4 space-y-3">
        <a
          href="https://bakery-house.org"
          target="_blank"
          rel="noopener"
          class="flex items-center justify-between rounded-lg bg-cream-100 px-3 py-2.5 text-sm font-medium text-gray-800 transition-colors hover:bg-cream-200"
        >
          <span class="flex items-center gap-2">
            <i class="mdi mdi-storefront-outline text-lg text-primary-800" aria-hidden="true"></i>
            View website
          </span>
          <i class="mdi mdi-open-in-new text-base text-gray-500" aria-hidden="true"></i>
          <span class="sr-only">(opens in a new tab)</span>
        </a>
        <div v-if="user" class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-800 text-white font-semibold uppercase" aria-hidden="true">
            {{ user.email?.[0] }}
          </div>
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-gray-900" :title="user.email">{{ user.email }}</p>
            <span v-if="user.role" :class="user.role === 'super_admin' ? 'badge-primary' : 'badge-soft'">{{ ROLES[user.role] }}</span>
          </div>
        </div>
        <button type="button" class="btn-secondary w-full" @click="onLogout">
          <i class="mdi mdi-logout text-lg" aria-hidden="true"></i>
          Log out
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <main id="main" class="flex-1 min-w-0" tabindex="-1">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup>
import { ROLES } from '~/composables/useAdminAuth'
import logo from '~/assets/images/logo.png'

const { user, isSuperAdmin, can, logout } = useAdminAuth()
const route = useRoute()
const menuOpen = ref(false)

const nav = [
  { to: '/', label: 'Dashboard', icon: 'mdi-view-dashboard-outline', exact: true },
  { to: '/news', label: 'News', icon: 'mdi-newspaper-variant-outline' },
  { to: '/bakery-items', label: 'Bakery Items', icon: 'mdi-food-croissant' },
  { to: '/bakery-types', label: 'Bakery Types', icon: 'mdi-tag-outline' },
  { to: '/customers', label: 'Our Customers', icon: 'mdi-handshake-outline' },
  { to: '/branches', label: 'Branches', icon: 'mdi-storefront-outline' }
]
const visibleNav = computed(() => nav.filter((item) => item.exact || can(item.to)))
const isActive = (item) => (item.exact ? route.path === item.to : route.path.startsWith(item.to))

// Close the mobile menu after navigating.
watch(() => route.path, () => { menuOpen.value = false })

const onLogout = async () => {
  await logout()
  await navigateTo('/login')
}

useSeoMeta({
  title: 'BakeryHouse Admin',
  description: 'Admin panel for managing BakeryHouse news, bakery items and branches.'
})

useHead({
  htmlAttrs: { lang: 'en' },
  link: [
    // Same typeface as the public site (design-system/MASTER.md).
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Lao:wght@400;500;600;700&display=swap' },
    {
      rel: 'stylesheet',
      // Pinned version + SRI hash (H4): a changed file on the CDN is refused.
      href: 'https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/css/materialdesignicons.min.css',
      integrity: 'sha384-HphS8cQyN+eYiJ5PMbzShG6qZdRtvHPVLPkYb8JwMkmNgaIxrFVDhQe3jIbq3EZ2',
      crossorigin: 'anonymous'
    }
  ]
})
</script>

<style scoped>
.nav-item {
  @apply relative flex items-center gap-3 min-h-[44px] px-3 rounded-lg text-sm font-medium text-gray-700
    transition-colors duration-base hover:bg-primary-50 hover:text-primary-800;
}
.nav-item.active {
  @apply bg-primary-50 text-primary-800 font-semibold;
}
.nav-item.active::before {
  content: '';
  @apply absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary-800;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--duration-base) var(--ease-standard);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
