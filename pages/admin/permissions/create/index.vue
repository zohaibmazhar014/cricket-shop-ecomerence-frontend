<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { createPermission } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
})

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await createPermission(form)
    await $toast.success('Permission created successfully')
    await navigateTo('/admin/permissions')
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
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Access control</span>
        <h1>Create Permission</h1>
        <p>Add a permission key for role access control.</p>
      </div>
      <NuxtLink to="/admin/permissions" class="btn btn-md btn-primary">Back to Permissions</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <div class="form-group">
        <label class="form-label">Name</label>
        <input v-model="form.name" class="form-control" type="text" required>
      </div>

      <div class="form-group">
        <label class="form-label">Slug</label>
        <input v-model="form.slug" class="form-control" type="text" placeholder="Auto generated if empty">
      </div>

      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Creating...' : 'Create Permission' }}
      </button>
    </form>
  </section>
</template>
