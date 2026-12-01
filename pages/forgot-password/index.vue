<script setup lang="ts">
import AuthCard from '~/components/auth/AuthCard.vue'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { forgotPassword, getErrorMessage } = useAuth()

const email = ref('')
const error = ref('')
const message = ref('')
const pending = ref(false)

const submit = async () => {
  error.value = ''
  message.value = ''
  pending.value = true

  try {
    const response = await forgotPassword(email.value)
    message.value = response.message
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <AuthCard
    eyebrow="Password help"
    title="Reset your password"
    text="Enter your email and we will send you a password reset link."
  >
    <form class="auth-card__form" @submit.prevent="submit">
      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
      <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

      <div class="auth-card__field">
        <label for="email">Email address</label>
        <input id="email" v-model="email" type="email" autocomplete="email" required>
      </div>

      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Sending link...' : 'Send Reset Link' }}
      </button>
    </form>

    <div class="auth-card__links">
      <NuxtLink to="/login">Back to login</NuxtLink>
    </div>
  </AuthCard>
</template>
