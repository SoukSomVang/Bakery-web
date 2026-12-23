<template>
  <NuxtPage v-if="$route.path === '/login'" />
  <div v-else class="flex min-h-screen bg-gray-100">
    <!-- Sidebar -->
    <div class="bg-gray-800 text-white w-64 min-h-screen p-4">
      <div class="mb-8">
        <h2 class="text-2xl font-bold">Bakery Admin</h2>
      </div>

      <nav class="space-y-2">
        <NuxtLink
          to="/"
          class="nav-link"
          :class="{ active: $route.path === '/' }"
        >
          <i class="mdi mdi-view-dashboard w-5 h-5"></i>
          Dashboard
        </NuxtLink>

        <NuxtLink
          to="/bakery-items"
          class="nav-link"
          :class="{ active: $route.path.startsWith('/bakery-items') }"
        >
          <i class="mdi mdi-food-croissant w-5 h-5"></i>
          Bakery Items
        </NuxtLink>

        <!-- <NuxtLink
          to="/storage"
          class="nav-link"
          :class="{ active: $route.path.startsWith('/storage') }"
        >
          <i class="mdi mdi-database w-5 h-5"></i>
          Storage Data
        </NuxtLink> -->

        <NuxtLink
          v-if="can('/branches')"
          to="/branches"
          class="nav-link"
          :class="{ active: $route.path.startsWith('/branches') }"
        >
          <i class="mdi mdi-source-branch w-5 h-5"></i>
          Branches
        </NuxtLink>

        <!-- <NuxtLink
          to="/bakeries"
          class="nav-link"
          :class="{ active: $route.path.startsWith('/bakeries') }"
        >
          <i class="mdi mdi-store w-5 h-5"></i>
          Bakeries
        </NuxtLink> -->

        <NuxtLink
          to="/bakery-types"
          class="nav-link"
          :class="{ active: $route.path.startsWith('/bakery-types') }"
        >
          <i class="mdi mdi-tag w-5 h-5"></i>
          Bakery Types
        </NuxtLink>

        <NuxtLink
          to="/news"
          class="nav-link"
          :class="{ active: $route.path.startsWith('/news') }"
        >
          <i class="mdi mdi-newspaper w-5 h-5"></i>
          News
        </NuxtLink>

        <NuxtLink
          v-if="isSuperAdmin"
          to="/users"
          class="nav-link"
          :class="{ active: $route.path.startsWith('/users') }"
        >
          <i class="mdi mdi-account-key w-5 h-5"></i>
          Users &amp; Roles
        </NuxtLink>
      </nav>

      <div class="mt-8 pt-4 border-t border-gray-700">
        <p v-if="user" class="px-4 text-xs text-gray-400 truncate" :title="user.email">{{ user.email }}</p>
        <p v-if="user?.role" class="px-4 mt-1 text-xs text-gray-500">{{ ROLES[user.role] }}</p>
        <button type="button" class="nav-link w-full mt-2" @click="onLogout">
          <i class="mdi mdi-logout w-5 h-5"></i>
          Log out
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col">
      <!-- Main Page Content -->
      <main class="flex-1">
        <NuxtPage />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ROLES } from '~/composables/useAdminAuth'

const { user, isSuperAdmin, can, logout } = useAdminAuth()
const onLogout = async () => {
  await logout()
  await navigateTo('/login')
}

// Meta tags for admin panel
useSeoMeta({
  title: "Bakery Admin Panel",
  ogTitle: "Bakery Admin Panel",
  description:
    "Admin panel for managing bakery items, storage data, and branches.",
  ogDescription:
    "Admin panel for managing bakery items, storage data, and branches.",
});

// Add MDI CSS and admin icon styles
useHead({
  link: [
    {
      rel: 'stylesheet',
      // Pinned version + SRI hash (H4): a changed file on the CDN is refused.
      href: 'https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/css/materialdesignicons.min.css',
      integrity: 'sha384-HphS8cQyN+eYiJ5PMbzShG6qZdRtvHPVLPkYb8JwMkmNgaIxrFVDhQe3jIbq3EZ2',
      crossorigin: 'anonymous'
    }
  ]
});
</script>

<style scoped>
.nav-link {
  @apply flex items-center space-x-3 px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors;
}

.nav-link.active {
  @apply bg-blue-600 hover:bg-blue-700;
}
</style>
