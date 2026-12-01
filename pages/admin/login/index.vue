<script setup lang="ts">
import AuthCard from '~/components/auth/AuthCard.vue'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { adminLogin, getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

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
    await adminLogin(form)
    await $toast.success('Logged in successfully')
    await navigateTo('/admin')
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <AuthCard
    eyebrow="Admin access"
    title="Login to admin"
    text="Use your store admin account to manage the Cricket Store dashboard."
  >
    <form class="auth-card__form" @submit.prevent="submit">
      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

      <div class="auth-card__field form-group">
        <label class="form-label" for="email">Admin email</label>
        <input id="email" v-model="form.email" class="form-control" type="email" autocomplete="email" required>
      </div>

      <div class="auth-card__field form-group">
        <label class="form-label" for="password">Password</label>
        <input id="password" v-model="form.password" class="form-control" type="password" autocomplete="current-password" required>
      </div>

      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Logging in...' : 'Login as Admin' }}
      </button>
    </form>

    <div class="auth-card__links">
      <NuxtLink to="/">Back to store</NuxtLink>
      <NuxtLink to="/login">User login</NuxtLink>
    </div>
  </AuthCard>
</template>
