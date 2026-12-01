export default defineNuxtRouteMiddleware(async () => {
  const { init, token, user } = useAuth()

  if (!token.value) {
    return
  }

  await init()

  if (user.value?.role === 'admin') {
    return navigateTo('/admin')
  }

  if (user.value) {
    return navigateTo('/profile')
  }
})
