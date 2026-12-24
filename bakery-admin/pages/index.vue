<template>
  <div class="page">
    <div class="page-header">
      <div>
        <p class="eyebrow">{{ today }}</p>
        <h1 class="page-title mt-1">{{ greeting }}</h1>
        <p class="page-subtitle">Here's what's on bakery-house.org today.</p>
      </div>
      <NuxtLink to="/news/create" class="btn-primary">
        <i class="mdi mdi-pencil-outline text-lg" aria-hidden="true"></i>
        Write a news post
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

    <div class="mt-10 grid gap-6 lg:grid-cols-5">
      <!-- Recently updated: who changed what, newest first -->
      <section class="lg:col-span-3" aria-labelledby="recent-title">
        <div class="flex items-baseline justify-between mb-4">
          <h2 id="recent-title" class="section-title">Recently updated</h2>
          <NuxtLink to="/news" class="text-sm font-medium text-primary-800 hover:text-primary-900">All news</NuxtLink>
        </div>
        <div class="card p-0 overflow-hidden">
          <ul v-if="loading" class="divide-y divide-cream-200" aria-label="Loading">
            <li v-for="i in 4" :key="i" class="flex items-center gap-3 px-5 py-4">
              <span class="h-10 w-10 rounded-lg bg-cream-200 animate-pulse"></span>
              <span class="flex-1 space-y-2">
                <span class="block h-3 w-2/3 rounded bg-cream-200 animate-pulse"></span>
                <span class="block h-3 w-1/3 rounded bg-cream-200 animate-pulse"></span>
              </span>
            </li>
          </ul>
          <ul v-else-if="recent.length" class="divide-y divide-cream-200">
            <li v-for="item in recent" :key="item.kind + item.id">
              <NuxtLink
                :to="item.to"
                class="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-cream-50 focus-visible:outline-none focus-visible:bg-cream-50"
              >
                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-800" aria-hidden="true">
                  <i :class="['mdi', item.icon, 'text-xl']"></i>
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-medium text-gray-900">{{ item.title }}</span>
                  <span class="block text-sm text-gray-500">
                    {{ item.kindLabel }} · {{ item.when }}<template v-if="item.by"> · by {{ item.by }}</template>
                  </span>
                </span>
                <span v-if="item.status" :class="item.status === 'Draft' ? 'badge-warning' : 'badge-success'">{{ item.status }}</span>
              </NuxtLink>
            </li>
          </ul>
          <p v-else class="px-5 py-8 text-center text-gray-500">Nothing has been changed yet.</p>
        </div>
      </section>

      <!-- Quick actions -->
      <section class="lg:col-span-2" aria-labelledby="actions-title">
        <h2 id="actions-title" class="section-title mb-4">Quick actions</h2>
        <div class="grid gap-3">
          <NuxtLink
            v-for="action in actions"
            :key="action.to"
            :to="action.to"
            class="card-interactive flex items-center gap-4 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
          >
            <span class="icon-chip shrink-0" aria-hidden="true"><i :class="['mdi', action.icon]"></i></span>
            <span class="min-w-0">
              <span class="block font-semibold text-gray-900">{{ action.label }}</span>
              <span class="block text-sm text-gray-600">{{ action.hint }}</span>
            </span>
            <i class="mdi mdi-arrow-right ml-auto text-xl text-gray-400" aria-hidden="true"></i>
          </NuxtLink>
        </div>
      </section>
    </div>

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

const firstName = computed(() => {
  const local = (user.value?.email || "").split("@")[0].replace(/[._-]+/g, " ").trim();
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "";
});
const greeting = computed(() => {
  const h = new Date().getHours();
  const part = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return firstName.value ? `${part}, ${firstName.value}` : part;
});
const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

// Firestore dates arrive as Timestamps, or (older items) as plain {seconds} maps.
const toDate = (v) => {
  if (!v) return null;
  if (typeof v.toDate === "function") return v.toDate();
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000);
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const timeAgo = (d) => {
  const sec = Math.round((d.getTime() - Date.now()) / 1000);
  const steps = [[60, "second"], [60, "minute"], [24, "hour"], [7, "day"], [4.35, "week"], [12, "month"], [Infinity, "year"]];
  let value = sec;
  for (const [size, unit] of steps) {
    if (Math.abs(value) < size) return rtf.format(Math.round(value), unit);
    value /= size;
  }
  return "";
};
const shortName = (email) => (email ? email.split("@")[0] : "");

const recent = computed(() => {
  const news = bakeryStore.news.map((n) => ({
    kind: "news", id: n.id, kindLabel: "News", icon: "mdi-newspaper-variant-outline",
    title: n.titleEn || n.title || "Untitled post", to: `/news/edit/${n.id}`,
    date: toDate(n.updatedAt) || toDate(n.createdAt), by: shortName(n.updatedBy || n.createdBy),
    status: n.isPublished ? "Published" : "Draft",
  }));
  const items = bakeryStore.bakeryItems.map((i) => ({
    kind: "item", id: i.id, kindLabel: "Bakery item", icon: "mdi-food-croissant",
    title: i.name || "Unnamed item", to: `/bakery-items/edit/${i.id}`,
    date: toDate(i.updatedAt) || toDate(i.createdAt), by: shortName(i.updatedBy || i.createdBy),
  }));
  return [...news, ...items]
    .filter((x) => x.date)
    .sort((a, b) => b.date - a.date)
    .slice(0, 6)
    .map((x) => ({ ...x, when: timeAgo(x.date) }));
});

const stats = computed(() => [
  { label: "News posts", value: bakeryStore.news.length, icon: "mdi-newspaper-variant-outline", to: "/news" },
  { label: "Bakery items", value: bakeryStore.bakeryItems.length, icon: "mdi-food-croissant", to: "/bakery-items" },
  { label: "Bakery types", value: bakeryStore.bakeryTypes.length, icon: "mdi-tag-outline", to: "/bakery-types" },
  { label: "Branches", value: bakeryStore.branches.length, icon: "mdi-storefront-outline", to: can("/branches") ? "/branches" : null },
]);

const actions = computed(() =>
  [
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
