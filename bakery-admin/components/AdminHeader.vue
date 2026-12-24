<template>
  <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
    <div class="page-header mb-0">
      <div>
        <h1 class="page-title">{{ title }}</h1>
        <p v-if="subtitle" class="page-subtitle">{{ subtitle }}</p>
      </div>

      <div class="flex items-center gap-4">
        <span class="text-sm text-gray-500">Updated {{ lastUpdated }}</span>
        <button type="button" class="btn-secondary" :disabled="loading" @click="refreshData">
          <i class="mdi mdi-refresh text-lg" :class="{ 'animate-spin': loading }" aria-hidden="true"></i>
          Refresh
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['refresh'])

const lastUpdated = ref(new Date().toLocaleString())

const refreshData = () => {
  emit('refresh')
  lastUpdated.value = new Date().toLocaleString()
}

// Update last updated time periodically
onMounted(() => {
  setInterval(() => {
    lastUpdated.value = new Date().toLocaleString()
  }, 60000) // Update every minute
})
</script>