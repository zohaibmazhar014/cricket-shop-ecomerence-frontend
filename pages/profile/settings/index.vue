<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

const { getErrorMessage, user } = useAuth()
const { updateSettings } = useProfile()

const error = ref('')
const message = ref('')
const pending = ref(false)
const form = reactive({
  name: user.value?.name || '',
  current_password: '',
  password: '',
  password_confirmation: '',
})

watch(user, (value) => {
  if (value && !form.name) {
    form.name = value.name
  }
}, { immediate: true })

const submit = async () => {
  pending.value = true
  error.value = ''
  message.value = ''

  const payload = {
    name: form.name,
    current_password: form.current_password || undefined,
    password: form.password || undefined,
    password_confirmation: form.password_confirmation || undefined,
  }

  try {
    const response = await updateSettings(payload)
    message.value = response.message
    form.current_password = ''
    form.password = ''
    form.password_confirmation = ''
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <section class="profile-page">
    <div class="profile-page__header">
      <div>
        <span class="profile-page__eyebrow">My account</span>
        <h1>Account Settings</h1>
        <p>Update your display name or change your account password.</p>
      </div>
      <NuxtLink to="/profile" class="button button--secondary">Back to Profile</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <label>
        <span>Name</span>
        <input v-model="form.name" type="text" required>
      </label>
      <label>
        <span>Current Password</span>
        <input v-model="form.current_password" type="password" autocomplete="current-password">
      </label>
      <label>
        <span>New Password</span>
        <input v-model="form.password" type="password" autocomplete="new-password">
      </label>
      <label>
        <span>Confirm New Password</span>
        <input v-model="form.password_confirmation" type="password" autocomplete="new-password">
      </label>
      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Saving...' : 'Save Settings' }}
      </button>
    </form>
  </section>
</template>
