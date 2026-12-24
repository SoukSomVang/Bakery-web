<template>
  <div class="min-h-dvh grid lg:grid-cols-2 bg-white">
    <!-- Brand panel (same deep red as the public site's hero and buttons) -->
    <div class="relative hidden lg:flex flex-col justify-between overflow-hidden bg-primary-800 p-12 text-white">
      <div class="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-700/60" aria-hidden="true"></div>
      <div class="absolute -left-16 -bottom-32 h-80 w-80 rounded-full bg-primary-900/70" aria-hidden="true"></div>
      <div class="relative flex items-center gap-3">
        <div class="rounded-2xl bg-white p-2 shadow-lg">
          <img :src="logo" alt="" class="h-14 w-14" width="56" height="56" />
        </div>
        <p class="text-xl font-bold">BakeryHouse</p>
      </div>
      <div class="relative max-w-md">
        <h2 class="text-4xl font-bold leading-tight">Fresh content for a fresh bakery.</h2>
        <p class="mt-4 text-primary-100">Manage news, bakery items and branches shown on bakery-house.org.</p>
      </div>
      <p class="relative text-sm text-primary-200">© {{ year }} BakeryHouse Holding Company Limited</p>
    </div>

    <!-- Sign-in form -->
    <div class="flex items-center justify-center bg-gray-50 px-4 py-12 lg:bg-white">
      <form class="w-full max-w-sm" novalidate @submit.prevent="submit">
        <div class="mb-8 text-center lg:text-left">
          <img :src="logo" alt="BakeryHouse" class="mx-auto mb-4 h-20 w-20 lg:hidden" width="80" height="80" />
          <h1 class="text-3xl font-bold text-gray-900">Sign in</h1>
          <p class="mt-2 text-gray-600">BakeryHouse admin panel</p>
        </div>

        <div class="card space-y-5 lg:border-0 lg:shadow-none lg:p-0">
          <div>
            <label for="email" class="form-label">Email</label>
            <input
              id="email"
              v-model.trim="email"
              type="email"
              autocomplete="username"
              required
              class="form-input"
              :aria-invalid="error ? 'true' : undefined"
              aria-describedby="login-error"
            />
          </div>

          <div>
            <label for="password" class="form-label">Password</label>
            <div class="relative">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                class="form-input pr-12"
                :aria-invalid="error ? 'true' : undefined"
                aria-describedby="login-error"
              />
              <button
                type="button"
                class="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-gray-500 hover:text-gray-800"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                :aria-pressed="showPassword"
                @click="showPassword = !showPassword"
              >
                <i :class="['mdi', showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline', 'text-xl']" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <div id="login-error" aria-live="polite">
            <p v-if="error" class="alert-error" role="alert">
              <i class="mdi mdi-alert-circle-outline text-lg" aria-hidden="true"></i>
              <span>{{ error }}</span>
            </p>
          </div>

          <button type="submit" :disabled="loading" class="btn-primary w-full">
            <i v-if="loading" class="mdi mdi-loading mdi-spin text-lg" aria-hidden="true"></i>
            {{ loading ? 'Signing in…' : 'Sign in' }}
          </button>
        </div>

        <p class="mt-6 text-center text-sm text-gray-500 lg:text-left">
          No account? Ask the super admin to add you.
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import logo from '~/assets/images/logo.png'

useSeoMeta({ title: 'Sign in - BakeryHouse Admin' })

const { login } = useAdminAuth()
const showPassword = ref(false)
const year = new Date().getFullYear()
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
      : e?.code === 'admin/role-check-failed'
        ? "Couldn't check your access right now. Check your connection and try again."
      : e?.code === 'admin/no-role'
        ? 'This account has no admin access. Ask the super admin to add you.'
        : 'Email or password is incorrect.'
  } finally {
    password.value = ''
    loading.value = false
  }
}
</script>
