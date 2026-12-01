<script setup lang="ts">
import ProductForm from '~/components/admin/ProductForm.vue'
import type { ProductCategory, ProductColour, ProductSize, ProductWeight } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { createProduct, listProductCategories, listProductColours, listProductSizes, listProductWeights } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const categories = ref<ProductCategory[]>([])
const colours = ref<ProductColour[]>([])
const sizes = ref<ProductSize[]>([])
const weights = ref<ProductWeight[]>([])
const error = ref('')
const loading = ref(true)
const pending = ref(false)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const [categoryResponse, colourResponse, sizeResponse, weightResponse] = await Promise.all([
      listProductCategories(),
      listProductColours(),
      listProductSizes(),
      listProductWeights(),
    ])
    categories.value = categoryResponse
    colours.value = colourResponse
    sizes.value = sizeResponse
    weights.value = weightResponse
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const submit = async (payload: FormData) => {
  pending.value = true
  error.value = ''

  try {
    await createProduct(payload)
    await $toast.success('Product created successfully')
    await navigateTo('/admin/products')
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
        <h1>Create Product</h1>
        <p>Add images, details, inventory, variants, SEO, and status.</p>
      </div>
      <NuxtLink to="/admin/products" class="btn btn-md btn-primary">Back to Products</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <ProductForm
      :categories="categories"
      :colours="colours"
      :sizes="sizes"
      :weights="weights"
      :pending="pending"
      :loading="loading"
      submit-label="Create Product"
      @submit="submit"
    />
  </section>
</template>
