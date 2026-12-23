export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const { user, waitForAuth, logout, can } = useAdminAuth()
  await waitForAuth()

  // Signed in to Firebase but not an admin (no role): sign out.
  if (user.value && !user.value.role) {
    await logout()
  }

  if (!user.value && to.path !== '/login') {
    return navigateTo('/login')
  }
  if (user.value && to.path === '/login') {
    return navigateTo('/')
  }
  // Pages the role may not open go back to the dashboard.
  if (user.value && to.path !== '/' && !can(to.path)) {
    return navigateTo('/')
  }
})
