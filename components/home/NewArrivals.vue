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
    const response = await listShopProducts({ new_arrival: '1' })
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
  <section id="new-arrivals" class="section featured-section new-arrivals-section">
    <div class="container">
      <div class="section-heading">
        <h2>
          <span>New</span>
          <strong>Arrivals</strong>
        </h2>

        <div class="featured-section-nav">
          <button class="new-arrivals-section-button-prev" type="button">
            PREV
            <i />
          </button>
          <button class="new-arrivals-section-button-next" type="button">
            NEXT
            <i />
          </button>
        </div>
      </div>

      <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
      <p v-if="loading" class="shop-products__empty">Loading new arrivals...</p>
      <p v-else-if="!products.length" class="shop-products__empty">No new arrivals found.</p>

      <Swiper
        v-else
        class="featured-section-slider"
        :modules="sliderModules"
        :slides-per-view="4"
        :space-between="16"
        :navigation="{ prevEl: '.new-arrivals-section-button-prev', nextEl: '.new-arrivals-section-button-next' }"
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
