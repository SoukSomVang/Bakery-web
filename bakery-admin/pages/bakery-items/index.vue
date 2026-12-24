<template>
  <div>
    <AdminHeader 
      title="Bakery Items" 
      subtitle="Manage your bakery products by category"
      :loading="loading"
      @refresh="refreshData"
    />
    
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- Actions -->
      <div class="flex flex-wrap justify-end gap-2 mb-4">
        <NuxtLink to="/bakery-items/manual" class="btn-secondary">
          <i class="mdi mdi-table text-lg" aria-hidden="true"></i>
          Manual view
        </NuxtLink>
        <NuxtLink to="/bakery-items/create" class="btn-primary">
          <i class="mdi mdi-plus text-lg" aria-hidden="true"></i>
          Add new item
        </NuxtLink>
      </div>

      <AdminListToolbar
        v-model:search="searchQuery"
        v-model:sort="sort"
        :sort-options="sortOptions"
        :result-count="filteredItems.length"
        :total="bakeryItems.length"
        :active-count="activeCount"
        item-label="bakery items"
        placeholder="Name, description or type…"
        @reset="clearFilter"
      >
        <template #filters>
          <div class="md:w-44">
            <label for="item-type" class="form-label">Type</label>
            <select id="item-type" v-model="filters.type" class="form-select">
              <option value="">All types</option>
              <option v-for="typeName in bakeryTypeNames" :key="typeName" :value="typeName">{{ typeName }}</option>
            </select>
          </div>
          <div class="md:w-40">
            <label for="item-reheat" class="form-label">Reheat</label>
            <select id="item-reheat" v-model="filters.reheat" class="form-select">
              <option value="">Any</option>
              <option value="yes">Can reheat</option>
              <option value="no">No reheat</option>
            </select>
          </div>
        </template>
      </AdminListToolbar>

      <!-- Error Message -->
      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
        {{ error }}
      </div>

      <!-- No Items Message -->
      <div v-if="!loading && filteredItems.length === 0" class="text-center py-12">
        <i class="mdi mdi-package-variant text-6xl text-gray-400 mx-auto mb-4 block"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No items found</h3>
        <p class="text-gray-500 mb-4">{{ activeCount ? 'No items match your search or filters.' : 'No bakery items yet.' }}</p>
        <NuxtLink to="/bakery-items/create" class="btn-primary">Add Your First Item</NuxtLink>
      </div>

      <!-- Items Grid -->
      <div v-else-if="!loading && filteredItems.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
        <div v-for="item in paginatedItems" :key="item.id" class="card hover:shadow-lg transition-shadow">
          <div class="aspect-w-16 aspect-h-9 mb-4">
            <img
              v-if="item.imageUrl"
              :src="convertGoogleDriveUrl(item.imageUrl)"
              :alt="item.name"
              class="w-full h-48 object-cover rounded-lg"
            />
            <div v-else class="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
              <i class="mdi mdi-image-outline text-5xl text-gray-400"></i>
            </div>
          </div>
          
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h3 class="font-semibold text-gray-900 truncate">{{ item.name }}</h3>
              <span class="px-2 py-1 text-xs bg-primary-100 text-primary-900 rounded-full">
                {{ item.type }}
              </span>
            </div>
            
            <p class="text-sm text-gray-600 line-clamp-2">{{ item.description || 'No description' }}</p>
            
            <div class="flex items-center justify-between">
              <span class="text-lg font-bold text-green-600">${{ item.price || '0.00' }}</span>
              <span class="text-sm text-gray-500">Stock: {{ item.stock || 0 }}</span>
            </div>
            
            <div class="flex items-center justify-between pt-3 border-t">
              <span class="text-xs text-gray-500">{{ formatDate(item.createdAt) }}</span>
              <div class="flex space-x-2">
                <NuxtLink
                  :to="`/bakery-items/edit/${item.id}`"
                  class="text-primary-800 hover:text-primary-900"
                >
                  <i class="mdi mdi-pencil w-4 h-4"></i>
                </NuxtLink>
                <button
                  @click="deleteItem(item)"
                  class="font-medium text-danger hover:text-red-800"
                  :disabled="loading"
                >
                  <i class="mdi mdi-delete w-4 h-4"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <AdminPagination
        v-if="!loading"
        :current-page="currentPage"
        :total-items="filteredItems.length"
        :items-per-page="itemsPerPage"
        :items-per-page-options="itemsPerPageOptions"
        :item-label="filters.type ? `${filters.type.toLowerCase()} items` : 'bakery items'"
        @go-to-first-page="goToFirstPage"
        @prev-page="prevPage"
        @next-page="nextPage"
        @go-to-last-page="goToLastPage"
        @go-to-page="goToPage"
        @change-items-per-page="changeItemsPerPage"
      />

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-800"></div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-semibold mb-4">Confirm Delete</h3>
        <p class="text-gray-600 mb-6">
          Are you sure you want to delete "{{ itemToDelete?.name }}"? This action cannot be undone.
        </p>
        <!-- The page-level error banner sits behind this overlay, so repeat it here -->
        <div v-if="deleteError" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {{ deleteError }}
        </div>
        <div class="flex justify-end space-x-3">
          <button @click="closeDeleteModal" class="btn-secondary">Cancel</button>
          <button @click="confirmDelete" class="btn-danger" :disabled="loading">
            {{ loading ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { describeError } from '../../../shared-configs/error-utils.js'
import { byDate, byText, byNumber } from '~/composables/useListControls'

const bakeryStore = useBakeryStore()
const { bakeryItems, bakeryTypes, loading, error } = storeToRefs(bakeryStore)
// Types from Bakery Types plus any type used on an item, so the filter is never empty.
const bakeryTypeNames = computed(() =>
  [...new Set([...bakeryStore.bakeryTypeNames, ...bakeryItems.value.map((i) => i.type)].filter(Boolean))].sort()
)
const { convertGoogleDriveUrl } = useGoogleDrive()

// Keyword search, filters and sort (composables/useListControls.js)
const { search: searchQuery, sort, filters, results: filteredItems, activeCount, reset } = useListControls(bakeryItems, {
  searchFields: ['name', 'description', 'type'],
  filters: {
    type: (item, v) => item.type === v,
    reheat: (item, v) => (v === 'yes') === !!item.can_reheat
  },
  sorts: {
    newest: byDate('createdAt', 'desc'),
    oldest: byDate('createdAt', 'asc'),
    updated: byDate('updatedAt', 'desc'),
    nameAsc: byText('name', 'asc'),
    nameDesc: byText('name', 'desc'),
    shelfLife: byNumber('shelf_life_days', 'asc')
  },
  defaultSort: 'newest'
})
const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'nameAsc', label: 'Name A–Z' },
  { value: 'nameDesc', label: 'Name Z–A' },
  { value: 'shelfLife', label: 'Shortest shelf life' }
]
const showDeleteModal = ref(false)
const itemToDelete = ref(null)
const deleteError = ref(null)

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(10)
const itemsPerPageOptions = [10, 20, 50]

// Pagination computed properties
const totalPages = computed(() => {
  return Math.ceil(filteredItems.value.length / itemsPerPage.value)
})

const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredItems.value.slice(start, end)
})

const startItem = computed(() => {
  return filteredItems.value.length > 0 ? (currentPage.value - 1) * itemsPerPage.value + 1 : 0
})

const endItem = computed(() => {
  const end = currentPage.value * itemsPerPage.value
  return Math.min(end, filteredItems.value.length)
})

const visiblePages = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const delta = 2

  let start = Math.max(1, current - delta)
  let end = Math.min(total, current + delta)

  if (current <= delta) {
    end = Math.min(total, 2 * delta + 1)
  }
  if (current + delta >= total) {
    start = Math.max(1, total - 2 * delta)
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

// Methods
const clearFilter = () => {
  reset()
  currentPage.value = 1
}

// Watch for search changes and reset pagination
watch(searchQuery, () => {
  currentPage.value = 1
})

// Pagination methods
const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const goToFirstPage = () => {
  currentPage.value = 1
}

const goToLastPage = () => {
  currentPage.value = totalPages.value
}

const changeItemsPerPage = (newItemsPerPage) => {
  itemsPerPage.value = newItemsPerPage
  currentPage.value = 1
}

// Watch for filter changes and reset pagination
watch([() => filters.type, () => filters.reheat, sort], () => {
  currentPage.value = 1
})

const deleteItem = (item) => {
  itemToDelete.value = item
  deleteError.value = null
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  itemToDelete.value = null
  deleteError.value = null
  // The failed delete also set the store error, which renders in the page
  // banner behind the modal — clear it too or it outlives the modal
  bakeryStore.clearError()
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return

  deleteError.value = null

  try {
    await bakeryStore.deleteBakeryItem(itemToDelete.value.id)
    closeDeleteModal()
  } catch (err) {
    // Keep the modal open and tell the user why it failed
    console.error('Failed to delete item:', err)
    deleteError.value = `Failed to delete "${itemToDelete.value.name}": ${describeError(err)}`
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const refreshData = () => {
  bakeryStore.fetchBakeryItems()
  bakeryStore.fetchBakeryTypes()
}

// Load data on mount
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
button {
  transition: all 0.3s ease;
}

button:hover {
  transform: translateY(-1px);
}

button:disabled {
  transform: none;
}

/* Ensure MDI icons are properly aligned in buttons */
.btn-primary i,
.btn-secondary i,
button i {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

/* Ensure consistent icon alignment in pagination */
.flex .space-x-2 button i {
  width: 1rem;
  height: 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>