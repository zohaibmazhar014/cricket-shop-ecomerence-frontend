<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { createShippingMethod } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const form = reactive({
  name: '',
  slug: '',
  description: '',
  charge: 0,
  status: 'active',
})

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await createShippingMethod(form)
    await $toast.success('Shipping method created successfully')
    await navigateTo('/admin/shipping-methods')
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
        <span class="admin-page__eyebrow">Checkout</span>
        <h1>Create Shipping Method</h1>
        <p>Add a delivery option and shipping charge.</p>
      </div>
      <NuxtLink to="/admin/shipping-methods" class="btn btn-md btn-primary">Back to Shipping</NuxtLink>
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
        {{ pending ? 'Creating...' : 'Create Method' }}
      </button>
    </form>
  </section>
</template>
