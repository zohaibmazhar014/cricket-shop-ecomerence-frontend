<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { getProductCategory, updateProductCategory } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const loading = ref(true)
const pending = ref(false)
const image = ref<File | null>(null)
const currentImage = ref('')
const removeImage = ref(false)
const form = reactive({
  name: '',
  slug: '',
  description: '',
  status: 'active',
})

const categoryId = computed(() => String(route.params.id))

const onImageChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  image.value = target.files?.[0] || null
  removeImage.value = false
}

const buildPayload = () => {
  const payload = new FormData()

  Object.entries(form).forEach(([key, value]) => {
    payload.append(key, String(value ?? ''))
  })

  payload.append('remove_image', removeImage.value ? '1' : '0')

  if (image.value) {
    payload.append('image', image.value)
  }

  return payload
}

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const category = await getProductCategory(categoryId.value)
    form.name = category.name
    form.slug = category.slug
    form.description = category.description || ''
    form.status = category.status
    currentImage.value = category.image_url || ''
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await updateProductCategory(categoryId.value, buildPayload())
    await $toast.success('Category updated successfully')
    await navigateTo('/admin/product-categories')
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    pending.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Catalog</span>
        <h1>Edit Category</h1>
        <p>Update product category details.</p>
      </div>
      <NuxtLink to="/admin/product-categories" class="btn btn-md btn-primary">Back to Categories</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading category...</p>
      <template v-else>
        <div class="form-group">
          <label class="form-label">Name</label>
          <input v-model="form.name" class="form-control" type="text" required>
        </div>
        <div class="form-group">
          <label class="form-label">Slug</label>
          <input v-model="form.slug" class="form-control" type="text">
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea v-model="form.description" class="form-control form-textarea" rows="4" />
        </div>
        <div class="form-group">
          <label class="form-label">Category Image</label>
          <input class="form-control" type="file" accept="image/*" @change="onImageChange">
        </div>
        <div v-if="currentImage" class="category-image-preview">
          <img :src="currentImage" :alt="form.name">
          <label class="form-label">
            <input v-model="removeImage" type="checkbox" :disabled="Boolean(image)">
            Remove image
          </label>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="form.status" class="form-control">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
          {{ pending ? 'Saving...' : 'Save Category' }}
        </button>
      </template>
    </form>
  </section>
</template>
