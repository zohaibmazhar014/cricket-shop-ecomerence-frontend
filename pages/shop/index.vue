<script setup lang="ts">
import type { Product, ProductCategory } from '~/composables/useAdminResources'

const { getErrorMessage } = useAuth()
const { listShopProducts } = useShop()
const route = useRoute()

const products = ref<Product[]>([])
const categories = ref<ProductCategory[]>([])
const loading = ref(true)
const error = ref('')
const filters = reactive({
  search: '',
  category: '',
  min_price: '',
  max_price: '',
  featured: '',
})

const fillFiltersFromRoute = () => {
  filters.search = typeof route.query.search === 'string' ? route.query.search : ''
  filters.category = typeof route.query.category === 'string' ? route.query.category : ''
}

const loadProducts = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await listShopProducts(filters)
    products.value = response.products
    categories.value = response.categories
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  filters.search = ''
  filters.category = ''
  filters.min_price = ''
  filters.max_price = ''
  filters.featured = ''
  loadProducts()
}

onMounted(() => {
  fillFiltersFromRoute()
  loadProducts()
})

watch(() => route.query, () => {
  fillFiltersFromRoute()
  loadProducts()
})
</script>

<template>
  <section class="shop-page">
    <div class="shop-page__hero">
      <span>Cricket Store</span>
      <h1>Shop cricket gear</h1>
      <p>Browse bats, balls, pads, shoes, kits, and store-ready products.</p>
    </div>

    <div class="shop-page__layout">
      <aside class="shop-filters">
        <h2>Filters</h2>
        <label>
          <span>Search</span>
          <input v-model="filters.search" type="search" placeholder="Search products">
        </label>
        <label>
          <span>Category</span>
          <select v-model="filters.category">
            <option value="">All categories</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </label>
        <label>
          <span>Min price</span>
          <input v-model="filters.min_price" type="number" min="0">
        </label>
        <label>
          <span>Max price</span>
          <input v-model="filters.max_price" type="number" min="0">
        </label>
        <label>
          <span>Featured</span>
          <select v-model="filters.featured">
            <option value="">All products</option>
            <option value="1">Featured only</option>
          </select>
        </label>
        <button type="button" class="button button--primary" @click="loadProducts">Apply Filters</button>
        <button type="button" class="button button--secondary" @click="resetFilters">Reset</button>
      </aside>

      <div class="shop-products">
        <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
        <p v-if="loading" class="shop-products__empty">Loading products...</p>
        <p v-else-if="!products.length" class="shop-products__empty">No products found.</p>

        <div v-else class="shop-products__grid">
          <article v-for="product in products" :key="product.id" class="shop-product-card">
            <NuxtLink :to="`/products/${product.id}`" class="product-card" :class="{ 'product-card--has-hover-image': Boolean(product.images?.[1]?.url) }">
              <span class="product-card__image">
                <img v-if="product.images?.[0]?.url" class="product-card__image-primary" :src="product.images[0].url" :alt="product.title">
                <img v-if="product.images?.[1]?.url" class="product-card__image-secondary" :src="product.images[1].url" :alt="product.title">
                <span v-if="!product.images?.[0]?.url" class="product-card__placeholder">No image</span>
              </span>
              <span class="product-card__content">
                <span>{{ product.category?.name || 'Cricket Gear' }}</span>
                <strong>{{ product.title }}</strong>
                <b>Rs. {{ Number(product.price).toLocaleString() }}</b>
              </span>
            </NuxtLink>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
