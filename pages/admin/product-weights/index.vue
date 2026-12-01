<script setup lang="ts">
import type { ProductWeight } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { deleteProductWeight, listProductWeights } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $swal, $toast } = useNuxtApp()

const weights = ref<ProductWeight[]>([])
const error = ref('')
const message = ref('')
const loading = ref(true)
const deletingId = ref<number | null>(null)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    weights.value = await listProductWeights()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const destroyWeight = async (weight: ProductWeight) => {
  const confirmation = await $swal.fire({
    title: 'Delete weight?',
    text: `Are you sure you want to delete ${weight.name}?`,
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

  deletingId.value = weight.id
  error.value = ''
  message.value = ''

  try {
    const response = await deleteProductWeight(weight.id)
    weights.value = weights.value.filter((item) => item.id !== weight.id)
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
        <span class="admin-page__eyebrow">Catalog</span>
        <h1>Product Weights</h1>
        <p>Manage weight options that can hold product-specific stock.</p>
      </div>
      <NuxtLink to="/admin/product-weights/create" class="btn btn-md btn-primary">Create Weight</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All weights</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>
      <p v-if="loading" class="admin-management__empty">Loading weights...</p>
      <p v-else-if="!weights.length" class="admin-management__empty">No weights found.</p>
      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Value</th>
            <th>Unit</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="weight in weights" :key="weight.id">
            <td>{{ weight.name }}</td>
            <td><span class="admin-badge">{{ weight.slug }}</span></td>
            <td>{{ weight.value || '-' }}</td>
            <td>{{ weight.unit || '-' }}</td>
            <td>{{ weight.status }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/product-weights/${weight.id}/edit`">Edit</NuxtLink>
                <button type="button" :disabled="deletingId === weight.id" @click="destroyWeight(weight)">
                  {{ deletingId === weight.id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
