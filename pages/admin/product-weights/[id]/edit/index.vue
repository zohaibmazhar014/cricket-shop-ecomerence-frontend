<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { getProductWeight, updateProductWeight } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const loading = ref(true)
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  value: '',
  unit: '',
  status: 'active',
})
const weightId = computed(() => String(route.params.id))

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const weight = await getProductWeight(weightId.value)
    form.name = weight.name
    form.slug = weight.slug
    form.value = weight.value || ''
    form.unit = weight.unit || ''
    form.status = weight.status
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
    await updateProductWeight(weightId.value, form)
    await $toast.success('Weight updated successfully')
    await navigateTo('/admin/product-weights')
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
        <h1>Edit Weight</h1>
        <p>Update product weight details.</p>
      </div>
      <NuxtLink to="/admin/product-weights" class="btn btn-md btn-primary">Back to Weights</NuxtLink>
    </div>
    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading weight...</p>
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
          <label class="form-label">Value</label>
          <input v-model="form.value" class="form-control" type="number" min="0" step="0.01">
        </div>
        <div class="form-group">
          <label class="form-label">Unit</label>
          <input v-model="form.unit" class="form-control" type="text">
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="form.status" class="form-control">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">{{ pending ? 'Saving...' : 'Save Weight' }}</button>
      </template>
    </form>
  </section>
</template>
