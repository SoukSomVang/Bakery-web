<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100 px-4">
    <form
      class="w-full max-w-sm bg-white rounded-xl shadow p-8 space-y-5"
      @submit.prevent="submit"
    >
      <div class="text-center">
        <h1 class="text-2xl font-bold text-gray-800">Bakery Admin</h1>
        <p class="text-sm text-gray-500 mt-1">Sign in to continue</p>
      </div>

      <div>
        <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          id="email"
          v-model.trim="email"
          type="email"
          autocomplete="username"
          required
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <p v-if="error" class="text-sm text-red-600" role="alert">{{ error }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium rounded-lg py-2 transition-colors"
      >
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>
  </div>
</template>

<script setup>
useSeoMeta({ title: 'Sign in - Bakery Admin' })

const { login } = useAdminAuth()
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const submit = async () => {
  error.value = ''
  loading.value = true
  try {
    await login(email.value, password.value)
    await navigateTo('/')
  } catch (e) {
    // One message for every failure so the form does not reveal which emails exist.
    error.value = e?.code === 'auth/too-many-requests'
      ? 'Too many attempts. Please wait a few minutes and try again.'
      : e?.code === 'admin/no-role'
        ? 'This account has no admin access. Ask the super admin to add you.'
        : 'Email or password is incorrect.'
  } finally {
    password.value = ''
    loading.value = false
  }
}
</script>
