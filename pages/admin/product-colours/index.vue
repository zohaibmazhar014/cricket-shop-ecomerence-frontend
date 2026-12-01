<script setup lang="ts">
import type { ProductColour } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { deleteProductColour, listProductColours } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $swal, $toast } = useNuxtApp()

const colours = ref<ProductColour[]>([])
const error = ref('')
const message = ref('')
const loading = ref(true)
const deletingId = ref<number | null>(null)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    colours.value = await listProductColours()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const destroyColour = async (colour: ProductColour) => {
  const confirmation = await $swal.fire({
    title: 'Delete colour?',
    text: `Are you sure you want to delete ${colour.name}?`,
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

  deletingId.value = colour.id
  error.value = ''
  message.value = ''

  try {
    const response = await deleteProductColour(colour.id)
    colours.value = colours.value.filter((item) => item.id !== colour.id)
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
        <h1>Product Colours</h1>
        <p>Manage colour options that can hold product-specific stock.</p>
      </div>
      <NuxtLink to="/admin/product-colours/create" class="btn btn-md btn-primary">Create Colour</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All colours</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>
      <p v-if="loading" class="admin-management__empty">Loading colours...</p>
      <p v-else-if="!colours.length" class="admin-management__empty">No colours found.</p>
      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Hex</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="colour in colours" :key="colour.id">
            <td>{{ colour.name }}</td>
            <td><span class="admin-badge">{{ colour.slug }}</span></td>
            <td>
              <span v-if="colour.hex_code" class="admin-colour-swatch">
                <i :style="{ background: colour.hex_code }" />
                {{ colour.hex_code }}
              </span>
              <span v-else>-</span>
            </td>
            <td>{{ colour.status }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/product-colours/${colour.id}/edit`">Edit</NuxtLink>
                <button type="button" :disabled="deletingId === colour.id" @click="destroyColour(colour)">
                  {{ deletingId === colour.id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
