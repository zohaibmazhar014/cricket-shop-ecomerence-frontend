<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { getShippingMethod, updateShippingMethod } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const loading = ref(true)
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  description: '',
  charge: 0,
  status: 'active',
})

const shippingMethodId = computed(() => String(route.params.id))

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const shippingMethod = await getShippingMethod(shippingMethodId.value)
    form.name = shippingMethod.name
    form.slug = shippingMethod.slug
    form.description = shippingMethod.description || ''
    form.charge = Number(shippingMethod.charge)
    form.status = shippingMethod.status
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
    await updateShippingMethod(shippingMethodId.value, form)
    await $toast.success('Shipping method updated successfully')
    await navigateTo('/admin/shipping-methods')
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
        <span class="admin-page__eyebrow">Checkout</span>
        <h1>Edit Shipping Method</h1>
        <p>Update delivery option details and charge.</p>
      </div>
      <NuxtLink to="/admin/shipping-methods" class="btn btn-md btn-primary">Back to Shipping</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading shipping method...</p>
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
          <label class="form-label">Charge</label>
          <input v-model.number="form.charge" class="form-control" type="number" min="0" step="0.01" required>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select v-model="form.status" class="form-control">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
          {{ pending ? 'Saving...' : 'Save Method' }}
        </button>
      </template>
    </form>
  </section>
</template>
