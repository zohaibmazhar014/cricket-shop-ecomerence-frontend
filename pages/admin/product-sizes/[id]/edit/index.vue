<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { getProductSize, updateProductSize } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const loading = ref(true)
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  code: '',
  status: 'active',
})
const sizeId = computed(() => String(route.params.id))

const loadData = async () => {
  loading.value = true
  error.value = ''
  try {
    const size = await getProductSize(sizeId.value)
    form.name = size.name
    form.slug = size.slug
    form.code = size.code || ''
    form.status = size.status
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
    await updateProductSize(sizeId.value, form)
    await $toast.success('Size updated successfully')
    await navigateTo('/admin/product-sizes')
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
        <h1>Edit Size</h1>
        <p>Update product size details.</p>
      </div>
      <NuxtLink to="/admin/product-sizes" class="btn btn-md btn-primary">Back to Sizes</NuxtLink>
    </div>
    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading size...</p>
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
          <label class="form-label">Code</label>
          <input v-model="form.code" class="form-control" type="text">
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="form.status" class="form-control">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">{{ pending ? 'Saving...' : 'Save Size' }}</button>
      </template>
    </form>
  </section>
</template>
