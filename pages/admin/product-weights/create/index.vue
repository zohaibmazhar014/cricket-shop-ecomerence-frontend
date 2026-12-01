<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { createProductWeight } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  value: '',
  unit: '',
  status: 'active',
})

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await createProductWeight(form)
    await $toast.success('Weight created successfully')
    await navigateTo('/admin/product-weights')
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
        <span class="admin-page__eyebrow">Catalog</span>
        <h1>Create Weight</h1>
        <p>Add a product weight option.</p>
      </div>
      <NuxtLink to="/admin/product-weights" class="btn btn-md btn-primary">Back to Weights</NuxtLink>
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
      <div class="form-group">
        <label class="form-label">Value</label>
        <input v-model="form.value" class="form-control" type="number" min="0" step="0.01" placeholder="500">
      </div>
      <div class="form-group">
        <label class="form-label">Unit</label>
        <input v-model="form.unit" class="form-control" type="text" placeholder="g, kg, lb">
      </div>
      <div class="form-group">
        <label class="form-label">Status</label>
        <select v-model="form.status" class="form-control">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">{{ pending ? 'Creating...' : 'Create Weight' }}</button>
    </form>
  </section>
</template>
