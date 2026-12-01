<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { getProductColour, updateProductColour } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const loading = ref(true)
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  hex_code: '#111827',
  status: 'active',
})
const colourId = computed(() => String(route.params.id))

const loadData = async () => {
  loading.value = true
  error.value = ''
  try {
    const colour = await getProductColour(colourId.value)
    form.name = colour.name
    form.slug = colour.slug
    form.hex_code = colour.hex_code || '#111827'
    form.status = colour.status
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
    await updateProductColour(colourId.value, form)
    await $toast.success('Colour updated successfully')
    await navigateTo('/admin/product-colours')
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
        <h1>Edit Colour</h1>
        <p>Update product colour details.</p>
      </div>
      <NuxtLink to="/admin/product-colours" class="btn btn-md btn-primary">Back to Colours</NuxtLink>
    </div>
    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading colour...</p>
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
          <label class="form-label">Colour</label>
          <div class="admin-colour-picker">
            <input v-model="form.hex_code" class="form-control" type="color">
            <input v-model="form.hex_code" class="form-control" type="text">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="form.status" class="form-control">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">{{ pending ? 'Saving...' : 'Save Colour' }}</button>
      </template>
    </form>
  </section>
</template>
