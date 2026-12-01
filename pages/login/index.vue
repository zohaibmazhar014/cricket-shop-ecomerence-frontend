<script setup lang="ts">
import AuthCard from '~/components/auth/AuthCard.vue'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { getErrorMessage, login } = useAuth()

const form = reactive({
  email: '',
  password: '',
})
const error = ref('')
const pending = ref(false)

const submit = async () => {
  error.value = ''
  pending.value = true

  try {
    await login(form)
    await navigateTo('/profile')
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <AuthCard
    eyebrow="Welcome back"
    title="Login to your account"
    text="Access your profile, orders, and cricket gear wishlist."
  >
    <form class="auth-card__form" @submit.prevent="submit">
      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

      <div class="auth-card__field">
        <label for="email">Email address</label>
        <input id="email" v-model="form.email" type="email" autocomplete="email" required>
      </div>

      <div class="auth-card__field">
        <label for="password">Password</label>
        <input id="password" v-model="form.password" type="password" autocomplete="current-password" required>
      </div>

      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Logging in...' : 'Login' }}
      </button>
    </form>

    <div class="auth-card__links">
      <NuxtLink to="/forgot-password">Forgot password?</NuxtLink>
      <NuxtLink to="/register">Create account</NuxtLink>
    </div>
  </AuthCard>
</template>
