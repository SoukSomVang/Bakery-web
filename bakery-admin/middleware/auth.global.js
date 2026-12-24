export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const { user, waitForAuth, refreshRole, logout, can } = useAdminAuth()
  await waitForAuth()

  // The role could not be read (offline, timeout): try again, and if it still
  // fails show an error page instead of signing the person out.
  if (user.value?.roleError) {
    await refreshRole()
    if (user.value?.roleError) {
      return showError({ statusCode: 503, statusMessage: "Couldn't check your access. Check your connection and reload the page." })
    }
  }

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
