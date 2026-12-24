<template>
  <div class="page">
    <div class="page-header">
      <div>
        <p class="text-sm font-medium text-primary-800">{{ greeting }}</p>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">What's on bakery-house.org right now.</p>
      </div>
      <NuxtLink to="/news/create" class="btn-primary">
        <i class="mdi mdi-plus text-lg" aria-hidden="true"></i>
        New news post
      </NuxtLink>
    </div>

    <!-- Stats -->
    <section aria-labelledby="stats-title">
      <h2 id="stats-title" class="sr-only">Overview</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <component
          :is="stat.to ? NuxtLinkComp : 'div'"
          v-for="stat in stats"
          :key="stat.label"
          :to="stat.to || undefined"
          :class="[stat.to ? 'card-interactive group' : 'card', 'flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600']"
        >
          <span class="icon-chip" aria-hidden="true"><i :class="['mdi', stat.icon]"></i></span>
          <span class="min-w-0">
            <span class="block text-sm font-medium text-gray-600">{{ stat.label }}</span>
            <span class="num block text-3xl font-bold text-gray-900">
              <span v-if="loading" class="inline-block h-8 w-12 animate-pulse rounded bg-gray-200 align-middle" aria-label="Loading"></span>
              <template v-else>{{ stat.value }}</template>
            </span>
          </span>
          <i v-if="stat.to" class="mdi mdi-chevron-right ml-auto text-2xl text-gray-400 transition-colors group-hover:text-primary-800" aria-hidden="true"></i>
        </component>
      </div>
    </section>

    <!-- Quick actions -->
    <section class="mt-10" aria-labelledby="actions-title">
      <h2 id="actions-title" class="section-title mb-4">Quick actions</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <NuxtLink
          v-for="action in actions"
          :key="action.to"
          :to="action.to"
          class="card-interactive flex items-start gap-3 p-5 hover:border-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
        >
          <i :class="['mdi', action.icon, 'text-2xl text-primary-800']" aria-hidden="true"></i>
          <span>
            <span class="block font-semibold text-gray-900">{{ action.label }}</span>
            <span class="block text-sm text-gray-600">{{ action.hint }}</span>
          </span>
        </NuxtLink>
      </div>
    </section>

    <p v-if="loadError" class="alert-error mt-6" role="alert">
      <i class="mdi mdi-alert-circle-outline text-lg" aria-hidden="true"></i>
      <span>Some numbers could not be loaded. Refresh the page to try again.</span>
    </p>
  </div>
</template>

<script setup>
const NuxtLinkComp = resolveComponent("NuxtLink");
const bakeryStore = useBakeryStore();
const { user, isSuperAdmin, can } = useAdminAuth();
const loading = ref(true);
const loadError = ref(false);

const greeting = computed(() => {
  const h = new Date().getHours();
  const part = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return user.value?.email ? `${part}, ${user.value.email.split("@")[0]}` : part;
});

const stats = computed(() => [
  { label: "News posts", value: bakeryStore.news.length, icon: "mdi-newspaper-variant-outline", to: "/news" },
  { label: "Bakery items", value: bakeryStore.bakeryItems.length, icon: "mdi-food-croissant", to: "/bakery-items" },
  { label: "Bakery types", value: bakeryStore.bakeryTypes.length, icon: "mdi-tag-outline", to: "/bakery-types" },
  { label: "Branches", value: bakeryStore.branches.length, icon: "mdi-storefront-outline", to: can("/branches") ? "/branches" : null },
]);

const actions = computed(() =>
  [
    { label: "Write news", hint: "Post an announcement", icon: "mdi-pencil-outline", to: "/news/create" },
    { label: "Add bakery item", hint: "New product with photo", icon: "mdi-plus-circle-outline", to: "/bakery-items/create" },
    { label: "Manage types", hint: "Cakes, breads and more", icon: "mdi-tag-multiple-outline", to: "/bakery-types" },
    { label: "Add branch", hint: "New shop location", icon: "mdi-map-marker-plus-outline", to: "/branches/create" },
  ].filter((a) => can(a.to))
);

onMounted(async () => {
  const results = await Promise.allSettled([
    bakeryStore.fetchNews(),
    bakeryStore.fetchBakeryItems(),
    bakeryStore.fetchBranches(),
    bakeryStore.fetchBakeryTypes(),
    // bakeries is super-admin-only data (see firestore.rules)
    isSuperAdmin.value ? bakeryStore.fetchBakeries() : Promise.resolve(),
  ]);
  loadError.value = results.some((r) => r.status === "rejected") || !!bakeryStore.error;
  loading.value = false;
});

useSeoMeta({
  title: "Dashboard - BakeryHouse Admin",
  description: "BakeryHouse admin dashboard with overview statistics",
});
</script>
