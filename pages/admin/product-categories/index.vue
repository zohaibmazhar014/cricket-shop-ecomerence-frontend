<script setup lang="ts">
import type { ProductCategory } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { deleteProductCategory, listProductCategories } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $swal, $toast } = useNuxtApp()

const categories = ref<ProductCategory[]>([])
const error = ref('')
const message = ref('')
const loading = ref(true)
const deletingId = ref<number | null>(null)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    categories.value = await listProductCategories()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const destroyCategory = async (category: ProductCategory) => {
  const confirmation = await $swal.fire({
    title: 'Delete category?',
    text: `Are you sure you want to delete ${category.name}?`,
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

  deletingId.value = category.id
  error.value = ''
  message.value = ''

  try {
    const response = await deleteProductCategory(category.id)
    categories.value = categories.value.filter((item) => item.id !== category.id)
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
        <h1>Product Categories</h1>
        <p>Create and manage product category records.</p>
      </div>
      <NuxtLink to="/admin/product-categories/create" class="btn btn-md btn-primary">Create Category</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All categories</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>

      <p v-if="loading" class="admin-management__empty">Loading categories...</p>
      <p v-else-if="!categories.length" class="admin-management__empty">No categories found.</p>

      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Slug</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="category in categories" :key="category.id">
            <td>
              <img v-if="category.image_url" class="admin-category-thumb" :src="category.image_url" :alt="category.name">
              <span v-else class="admin-badge">No image</span>
            </td>
            <td>{{ category.name }}</td>
            <td><span class="admin-badge">{{ category.slug }}</span></td>
            <td>{{ category.status }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/product-categories/${category.id}/edit`">Edit</NuxtLink>
                <button type="button" :disabled="deletingId === category.id" @click="destroyCategory(category)">
                  {{ deletingId === category.id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
