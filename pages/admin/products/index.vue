<script setup lang="ts">
import type { Product } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { deleteProduct, listProducts } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $swal, $toast } = useNuxtApp()

const products = ref<Product[]>([])
const error = ref('')
const message = ref('')
const loading = ref(true)
const deletingId = ref<number | null>(null)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    products.value = await listProducts()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const destroyProduct = async (product: Product) => {
  const confirmation = await $swal.fire({
    title: 'Delete product?',
    text: `Are you sure you want to delete ${product.title}?`,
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

  deletingId.value = product.id
  error.value = ''
  message.value = ''

  try {
    const response = await deleteProduct(product.id)
    products.value = products.value.filter((item) => item.id !== product.id)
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
        <h1>Products</h1>
        <p>Manage product details, inventory, images, SEO, and publishing status.</p>
      </div>
      <NuxtLink to="/admin/products/create" class="btn btn-md btn-primary">Create Product</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All products</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>

      <p v-if="loading" class="admin-management__empty">Loading products...</p>
      <p v-else-if="!products.length" class="admin-management__empty">No products found.</p>

      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>SKU</th>
            <th>Category</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Status</th>
            <th>Featured</th>
            <th>New Arrival</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in products" :key="product.id">
            <td>{{ product.title }}</td>
            <td>{{ product.sku }}</td>
            <td>{{ product.category?.name || '-' }}</td>
            <td>{{ product.price }}</td>
            <td>{{ product.quantity }}</td>
            <td><span class="admin-badge">{{ product.status }}</span></td>
            <td>{{ product.featured ? 'Yes' : 'No' }}</td>
            <td>{{ product.new_arrival ? 'Yes' : 'No' }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/products/${product.id}/edit`">Edit</NuxtLink>
                <button type="button" :disabled="deletingId === product.id" @click="destroyProduct(product)">
                  {{ deletingId === product.id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
