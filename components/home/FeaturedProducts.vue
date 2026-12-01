<script setup lang="ts">
import { Navigation } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/vue'
import 'swiper/css'
import 'swiper/css/navigation'
import type { Product } from '~/composables/useAdminResources'
import ProductCard from './ProductCard.vue'

const { getErrorMessage } = useAuth()
const { listShopProducts } = useShop()

const products = ref<Product[]>([])
const loading = ref(true)
const error = ref('')
const sliderModules = [Navigation]

const loadProducts = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await listShopProducts({ featured: '1' })
    products.value = response.products.slice(0, 8)
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

onMounted(loadProducts)
</script>

<template>
  <section id="featured" class="section featured-section">
    <div class="container">
      <div class="section-heading">
        <h2>
          <span>Featured</span>
          <strong>Products</strong>
        </h2>

        <div class="featured-section-nav">
          <button class="featured-section-button-prev" type="button">
            PREV
            <i />
          </button>
          <button class="featured-section-button-next" type="button">
            NEXT
            <i />
          </button>
        </div>
      </div>

      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
      <p v-if="loading" class="shop-products__empty">Loading featured products...</p>
      <p v-else-if="!products.length" class="shop-products__empty">No featured products found.</p>

      <Swiper
        v-else
        class="featured-section-slider"
        :modules="sliderModules"
        :slides-per-view="4"
        :space-between="16"
        :navigation="{ prevEl: '.featured-section-button-prev', nextEl: '.featured-section-button-next' }"
        :breakpoints="{
          0: { slidesPerView: 1 },
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 4 },
        }"
      >
        <SwiperSlide v-for="product in products" :key="product.id">
          <ProductCard :product="product" />
        </SwiperSlide>
      </Swiper>
    </div>
  </section>
</template>
