<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { createProductColour } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  hex_code: '#111827',
  status: 'active',
})

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await createProductColour(form)
    await $toast.success('Colour created successfully')
    await navigateTo('/admin/product-colours')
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
        <h1>Create Colour</h1>
        <p>Add a product colour option.</p>
      </div>
      <NuxtLink to="/admin/product-colours" class="btn btn-md btn-primary">Back to Colours</NuxtLink>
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
        <label class="form-label">Colour</label>
        <div class="admin-colour-picker">
          <input v-model="form.hex_code" class="form-control" type="color">
          <input v-model="form.hex_code" class="form-control" type="text" placeholder="#111827">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Status</label>
        <select v-model="form.status" class="form-control">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">{{ pending ? 'Creating...' : 'Create Colour' }}</button>
    </form>
  </section>
</template>
