<script setup lang="ts">
import AuthCard from '~/components/auth/AuthCard.vue'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const route = useRoute()
const { getErrorMessage, resetPassword } = useAuth()

const form = reactive({
  email: String(route.query.email || ''),
  token: String(route.query.token || ''),
  password: '',
  password_confirmation: '',
})
const error = ref('')
const message = ref('')
const pending = ref(false)

const submit = async () => {
  error.value = ''
  message.value = ''
  pending.value = true

  try {
    const response = await resetPassword(form)
    message.value = response.message
    setTimeout(() => navigateTo('/login'), 1200)
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <AuthCard
    eyebrow="Secure reset"
    title="Choose a new password"
    text="Set a fresh password for your Cricket Store account."
  >
    <form class="auth-card__form" @submit.prevent="submit">
      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
      <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

      <div class="auth-card__field">
        <label for="email">Email address</label>
        <input id="email" v-model="form.email" type="email" autocomplete="email" required>
      </div>

      <div class="auth-card__field">
        <label for="token">Reset token</label>
        <input id="token" v-model="form.token" type="text" required>
      </div>

      <div class="auth-card__field">
        <label for="password">New password</label>
        <input id="password" v-model="form.password" type="password" autocomplete="new-password" required>
      </div>

      <div class="auth-card__field">
        <label for="password_confirmation">Confirm password</label>
        <input id="password_confirmation" v-model="form.password_confirmation" type="password" autocomplete="new-password" required>
      </div>

      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Resetting password...' : 'Reset Password' }}
      </button>
    </form>

    <div class="auth-card__links">
      <NuxtLink to="/login">Back to login</NuxtLink>
    </div>
  </AuthCard>
</template>
