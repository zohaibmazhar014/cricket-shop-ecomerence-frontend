<script setup lang="ts">
import AuthCard from '~/components/auth/AuthCard.vue'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { getErrorMessage, register } = useAuth()

const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
})
const error = ref('')
const pending = ref(false)

const submit = async () => {
  error.value = ''
  pending.value = true

  try {
    await register(form)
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
    eyebrow="Create account"
    title="Join Cricket Store"
    text="Create your customer account to manage orders and save your favorite gear."
  >
    <form class="auth-card__form" @submit.prevent="submit">
      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

      <div class="auth-card__field">
        <label for="name">Full name</label>
        <input id="name" v-model="form.name" type="text" autocomplete="name" required>
      </div>

      <div class="auth-card__field">
        <label for="email">Email address</label>
        <input id="email" v-model="form.email" type="email" autocomplete="email" required>
      </div>

      <div class="auth-card__field">
        <label for="password">Password</label>
        <input id="password" v-model="form.password" type="password" autocomplete="new-password" required>
      </div>

      <div class="auth-card__field">
        <label for="password_confirmation">Confirm password</label>
        <input id="password_confirmation" v-model="form.password_confirmation" type="password" autocomplete="new-password" required>
      </div>

      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Creating account...' : 'Create Account' }}
      </button>
    </form>

    <div class="auth-card__links">
      <span>Already have an account?</span>
      <NuxtLink to="/login">Login</NuxtLink>
    </div>
  </AuthCard>
</template>
