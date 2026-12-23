export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const { user, waitForAuth } = useAdminAuth()
  await waitForAuth()

  if (!user.value && to.path !== '/login') {
    return navigateTo('/login')
  }
  if (user.value && to.path === '/login') {
    return navigateTo('/')
  }
})
