<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { createProductSize } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  code: '',
  status: 'active',
})

const submit = async () => {
  pending.value = true
  error.value = ''
  try {
    await createProductSize(form)
    await $toast.success('Size created successfully')
    await navigateTo('/admin/product-sizes')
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
        <h1>Create Size</h1>
        <p>Add a product size option.</p>
      </div>
      <NuxtLink to="/admin/product-sizes" class="btn btn-md btn-primary">Back to Sizes</NuxtLink>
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
        <label class="form-label">Code</label>
        <input v-model="form.code" class="form-control" type="text" placeholder="L, XL, 42">
      </div>
      <div class="form-group">
        <label class="form-label">Status</label>
        <select v-model="form.status" class="form-control">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">{{ pending ? 'Creating...' : 'Create Size' }}</button>
    </form>
  </section>
</template>
