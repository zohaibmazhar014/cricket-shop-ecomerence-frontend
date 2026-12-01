<script setup lang="ts">
import type { ShippingMethod } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { deleteShippingMethod, listShippingMethods } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $swal, $toast } = useNuxtApp()

const shippingMethods = ref<ShippingMethod[]>([])
const error = ref('')
const message = ref('')
const loading = ref(true)
const deletingId = ref<number | null>(null)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    shippingMethods.value = await listShippingMethods()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const destroyShippingMethod = async (shippingMethod: ShippingMethod) => {
  const confirmation = await $swal.fire({
    title: 'Delete shipping method?',
    text: `Are you sure you want to delete ${shippingMethod.name}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#64748b',
  })

  if (!confirmation.isConfirmed) {
    return
  }

  deletingId.value = shippingMethod.id
  error.value = ''
  message.value = ''

  try {
    const response = await deleteShippingMethod(shippingMethod.id)
    shippingMethods.value = shippingMethods.value.filter((item) => item.id !== shippingMethod.id)
    message.value = response.message
    await $toast.success(response.message)
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    deletingId.value = null
  }
}

onMounted(loadData)
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Checkout</span>
        <h1>Shipping Methods</h1>
        <p>Manage checkout delivery options and shipping charges.</p>
      </div>
      <NuxtLink to="/admin/shipping-methods/create" class="btn btn-md btn-primary">Create Method</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All methods</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>
      <p v-if="loading" class="admin-management__empty">Loading shipping methods...</p>
      <p v-else-if="!shippingMethods.length" class="admin-management__empty">No shipping methods found.</p>
      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Charge</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="shippingMethod in shippingMethods" :key="shippingMethod.id">
            <td>{{ shippingMethod.name }}</td>
            <td><span class="admin-badge">{{ shippingMethod.slug }}</span></td>
            <td>Rs. {{ Number(shippingMethod.charge).toLocaleString() }}</td>
            <td>{{ shippingMethod.status }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/shipping-methods/${shippingMethod.id}/edit`">Edit</NuxtLink>
                <button type="button" :disabled="deletingId === shippingMethod.id" @click="destroyShippingMethod(shippingMethod)">
                  {{ deletingId === shippingMethod.id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
