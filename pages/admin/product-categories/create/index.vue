<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { createProductCategory } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const image = ref<File | null>(null)
const form = reactive({
  name: '',
  slug: '',
  description: '',
  status: 'active',
})

const onImageChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  image.value = target.files?.[0] || null
}

const buildPayload = () => {
  const payload = new FormData()

  Object.entries(form).forEach(([key, value]) => {
    payload.append(key, String(value ?? ''))
  })

  if (image.value) {
    payload.append('image', image.value)
  }

  return payload
}

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await createProductCategory(buildPayload())
    await $toast.success('Category created successfully')
    await navigateTo('/admin/product-categories')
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
        <h1>Create Category</h1>
        <p>Add a new product category.</p>
      </div>
      <NuxtLink to="/admin/product-categories" class="btn btn-md btn-primary">Back to Categories</NuxtLink>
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
        <label class="form-label">Description</label>
        <textarea v-model="form.description" class="form-control form-textarea" rows="4" />
      </div>
      <div class="form-group">
        <label class="form-label">Category Image</label>
        <input class="form-control" type="file" accept="image/*" @change="onImageChange">
      </div>
      <div class="form-group">
        <label class="form-label">Status</label>
        <select v-model="form.status" class="form-control">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Creating...' : 'Create Category' }}
      </button>
    </form>
  </section>
</template>
