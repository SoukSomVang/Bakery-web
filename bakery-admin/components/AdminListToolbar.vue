<template>
  <div class="card p-4 mb-6" role="search">
    <div class="flex flex-col gap-3 2xl:flex-row 2xl:items-end">
      <!-- Keyword search (own row until the screen is very wide) -->
      <div class="flex-1 min-w-0 2xl:min-w-[20rem]">
        <label :for="`${id}-search`" class="form-label">Search</label>
        <div class="relative">
          <i class="mdi mdi-magnify pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl text-gray-400" aria-hidden="true"></i>
          <input
            :id="`${id}-search`"
            type="search"
            :value="search"
            :placeholder="placeholder"
            autocomplete="off"
            class="form-input pl-10"
            @input="$emit('update:search', $event.target.value)"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:flex md:flex-wrap md:items-end">
      <!-- Page-specific filters (selects, chips) -->
      <slot name="filters" />

      <!-- Sort -->
      <div v-if="sortOptions.length" class="md:w-52">
        <label :for="`${id}-sort`" class="form-label">Sort by</label>
        <select :id="`${id}-sort`" :value="sort" class="form-select" @change="$emit('update:sort', $event.target.value)">
          <option v-for="o in sortOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </div>
      </div>
    </div>

    <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
      <p class="text-gray-600" aria-live="polite">
        <template v-if="activeCount">Showing <strong class="num text-gray-900">{{ resultCount }}</strong> of <span class="num">{{ total }}</span> {{ itemLabel }}</template>
        <template v-else><strong class="num text-gray-900">{{ total }}</strong> {{ itemLabel }}</template>
      </p>
      <button v-if="activeCount" type="button" class="btn-ghost btn-sm" @click="$emit('reset')">
        <i class="mdi mdi-filter-remove-outline text-lg" aria-hidden="true"></i>
        Clear search &amp; filters
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  search: { type: String, default: '' },
  sort: { type: String, default: '' },
  sortOptions: { type: Array, default: () => [] },
  placeholder: { type: String, default: 'Type a keyword…' },
  resultCount: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  activeCount: { type: Number, default: 0 },
  itemLabel: { type: String, default: 'items' }
})
defineEmits(['update:search', 'update:sort', 'reset'])

const id = useId()
</script>
