export default defineNuxtRouteMiddleware(async () => {
  const { init, token, user } = useAuth()

  if (!token.value) {
    return navigateTo('/admin/login')
  }

  await init()

  if (user.value?.role !== 'admin') {
    return navigateTo('/login')
  }
})
