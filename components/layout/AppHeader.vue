<script setup lang="ts">
import type { Product, ProductCategory } from '~/composables/useAdminResources'

const { init, logout, token, user } = useAuth()
const { count: cartCount, openCart } = useCart()
const { count: wishlistCount } = useWishlist()
const { getErrorMessage } = useAuth()
const { listShopProducts } = useShop()
const accountLink = computed(() => user.value?.role === 'admin' ? '/admin' : '/profile')
const categories = ref<ProductCategory[]>([])
const products = ref<Product[]>([])
const search = ref('')
const selectedCategory = ref('')
const categoriesOpen = ref(false)
const searchOpen = ref(false)
const searchLoading = ref(false)
const searchError = ref('')
const selectedCategoryName = computed(() => categories.value.find((category) => String(category.id) === selectedCategory.value)?.name || 'All Categories')

let searchTimer: ReturnType<typeof setTimeout> | undefined

const loadCategories = async () => {
  try {
    const response = await listShopProducts()
    categories.value = response.categories
  } catch (exception) {
    searchError.value = getErrorMessage(exception)
  }
}

const runSearch = async () => {
  const term = search.value.trim()

  if (!term && !selectedCategory.value) {
    products.value = []
    searchLoading.value = false
    return
  }

  searchLoading.value = true
  searchError.value = ''
  searchOpen.value = true

  try {
    const response = await listShopProducts({
      search: term,
      category: selectedCategory.value,
    })
    products.value = response.products.slice(0, 6)
  } catch (exception) {
    searchError.value = getErrorMessage(exception)
  } finally {
    searchLoading.value = false
  }
}

const queueSearch = () => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(runSearch, 350)
}

const submitSearch = async () => {
  const query: Record<string, string> = {}

  if (search.value.trim()) {
    query.search = search.value.trim()
  }

  if (selectedCategory.value) {
    query.category = selectedCategory.value
  }

  searchOpen.value = false
  await navigateTo({ path: '/shop', query })
}

const selectCategory = (categoryId = '') => {
  selectedCategory.value = categoryId
  categoriesOpen.value = false
  searchOpen.value = true
  queueSearch()
}

onMounted(() => {
  init()
  loadCategories()
})

onBeforeUnmount(() => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
})

watch([search, selectedCategory], queueSearch)
watch(searchOpen, (value) => {
  if (value && (search.value.trim() || selectedCategory.value) && !products.value.length) {
    queueSearch()
  }
})
</script>

<template>
  <header class="site-header">
      <div class="site-header__top">
        <NuxtLink to="/" class="site-header__logo">
          <img src="~/assets/images/logo.png" alt="logo">
        </NuxtLink>

        <form class="site-header__search" @submit.prevent="submitSearch">
          <input v-model="search" type="search" placeholder="Search in..." @focus="searchOpen = true">
          <select v-model="selectedCategory" aria-label="Select category" @focus="searchOpen = true">
            <option value="">All Categories</option>
            <option v-for="category in categories" :key="category.id" :value="String(category.id)">
              {{ category.name }}
            </option>
          </select>
          <button type="submit" aria-label="Search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M10.8 18.1a7.3 7.3 0 1 1 0-14.6 7.3 7.3 0 0 1 0 14.6Zm0-1.8a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Zm5.1.8 1.2-1.2 4.1 4.1-1.2 1.2-4.1-4.1Z" />
            </svg>
          </button>
          <div v-if="searchOpen && (search || selectedCategory || searchLoading)" class="site-header__search-panel">
            <div v-if="searchLoading" class="site-header__search-skeleton">
              <article v-for="item in 2" :key="item">
                <span />
                <div>
                  <b />
                  <small />
                </div>
              </article>
            </div>
            <p v-else-if="searchError" class="site-header__search-empty">{{ searchError }}</p>
            <p v-else-if="!products.length" class="site-header__search-empty">No products found.</p>
            <div v-else class="site-header__search-results">
              <NuxtLink v-for="product in products" :key="product.id" :to="`/products/${product.id}`" @click="searchOpen = false">
                <img v-if="product.images?.[0]?.url" :src="product.images[0].url" :alt="product.title">
                <span v-else />
                <div>
                  <strong>{{ product.title }}</strong>
                  <small>{{ product.category?.name || selectedCategoryName }}</small>
                  <b>Rs. {{ Number(product.price).toLocaleString() }}</b>
                </div>
              </NuxtLink>
            </div>
          </div>
        </form>

        <div class="site-header__actions">
          <NuxtLink :to="token && user ? accountLink : '/login'" class="site-header__icon-link">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-1.7a3.3 3.3 0 1 0 0-6.6 3.3 3.3 0 0 0 0 6.6Zm8.5 10.7h-1.8a6.7 6.7 0 0 0-13.4 0H3.5a8.5 8.5 0 0 1 17 0Z" />
            </svg>
            <span>Account</span>
          </NuxtLink>

          <NuxtLink to="/wishlist" class="site-header__icon-link">
            <span class="site-header__cart-count">{{ wishlistCount }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.1 10.6 19.8C5.6 15.3 2.5 12.5 2.5 8.9 2.5 6 4.8 3.7 7.7 3.7 9.3 3.7 10.9 4.5 12 5.8 13.1 4.5 14.7 3.7 16.3 3.7 19.2 3.7 21.5 6 21.5 8.9 21.5 12.5 18.4 15.3 13.4 19.8L12 21.1Z" />
            </svg>
            <span>Wishlist</span>
          </NuxtLink>

          <button type="button" class="site-header__icon-link site-header__cart" @click="openCart">
            <span class="site-header__cart-count">{{ cartCount }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M7.1 19.4a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Zm10.2 0a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4ZM2.5 2h2.7l2.5 12.1h8.5l2.2-7.1H8.2L7.9 5.3h12.8l-3.1 10.5H6.3L4 3.7H2.5V2Z" />
            </svg>
            <span>Cart</span>
          </button>
        </div>
      </div>
      <div class="site-header__bottom">
          <button type="button" class="site-header__category-button" @click="categoriesOpen = !categoriesOpen">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16v1.8H4V6Zm0 5.1h16v1.8H4v-1.8Zm0 5.1h16V18H4v-1.8Z" />
            </svg>
            Categories
          </button>
          <div v-if="categoriesOpen" class="site-header__category-menu">
            <div class="site-header__category-menu-header">
              <button type="button" @click="categoriesOpen = false">X</button>
              <strong>Categories</strong>
            </div>
            <NuxtLink to="/shop" @click="selectCategory()">All collections</NuxtLink>
            <NuxtLink v-for="category in categories" :key="category.id" :to="{ path: '/shop', query: { category: category.id } }" @click="selectCategory(String(category.id))">
              {{ category.name }}
            </NuxtLink>
          </div>
  
          <nav class="site-header__nav">
            <NuxtLink to="/shop">Shop</NuxtLink>
            <NuxtLink to="/shop">All Collections</NuxtLink>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="#faqs">Faqs</a>
            <a href="#blogs">Blogs</a>
          </nav>
  
          <button v-if="token && user" type="button" class="site-header__logout" @click="logout">Logout</button>
      </div>
  </header>
</template>
