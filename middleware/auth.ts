export default defineNuxtRouteMiddleware(async () => {
  const { init, token, user } = useAuth()

  if (!token.value) {
    return navigateTo('/login')
  }

  await init()

  if (!user.value) {
    return navigateTo('/login')
  }
})
