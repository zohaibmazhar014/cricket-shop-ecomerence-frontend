<script setup lang="ts">
import { Navigation } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/vue'
import 'swiper/css'
import 'swiper/css/navigation'
import type { Product, ProductCategory } from '~/composables/useAdminResources'

type CategoryCard = ProductCategory & {
  image: string
}

const { getErrorMessage } = useAuth()
const { listShopProducts } = useShop()

const categories = ref<CategoryCard[]>([])
const loading = ref(true)
const error = ref('')
const sliderModules = [Navigation]

const getCategoryImage = (category: ProductCategory, products: Product[]) => {
  const product = products.find((item) => item.product_category_id === category.id && item.images?.[0]?.url)

  return product?.images?.[0]?.url || ''
}

const loadCategories = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await listShopProducts()
    categories.value = response.categories.map((category) => ({
      ...category,
      image: category.image_url || getCategoryImage(category, response.products),
    }))
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

onMounted(loadCategories)
</script>

<template>
  <section id="categories" class="section categories-section">
    <div class="container">
      <div class="section-heading">
        <h2>
          <span>Shop</span>
          <strong>Categories</strong>
        </h2>
        <div class="featured-section-nav">
          <button class="categories-section-button-prev" type="button">
            PREV
            <i />
          </button>
          <button class="categories-section-button-next" type="button">
            NEXT
            <i />
          </button>
        </div>
      </div>

      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
      <div v-if="loading" class="categories-section-track">
        <article v-for="item in 6" :key="item" class="category-card category-card--skeleton">
          <span />
          <b />
        </article>
      </div>
      <p v-else-if="!categories.length" class="shop-products__empty">No categories found.</p>

      <Swiper v-else class="categories-section-swiper" :modules="sliderModules" :slides-per-view="4" :space-between="18"
        :navigation="{ prevEl: '.categories-section-button-prev', nextEl: '.categories-section-button-next' }" :breakpoints="{
          0: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 4 },
        }">
        <SwiperSlide v-for="category in categories" :key="category.id">
          <NuxtLink :to="{ path: '/shop', query: { category: category.id } }" class="category-card">
            <div class="category-card-image">
              <img v-if="category.image" :src="category.image" :alt="category.name">
              <span v-else>{{ category.name.charAt(0) }}</span>
            </div>
          </NuxtLink>
        </SwiperSlide>
      </Swiper>
    </div>
  </section>
</template>
