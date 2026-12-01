<script setup lang="ts">
import type { Product } from '~/composables/useAdminResources'

const props = defineProps<{
  product: Product
}>()

const { addItem } = useCart()
const { hasItem, toggleProduct } = useWishlist()

const productLink = computed(() => `/products/${props.product.id}`)
const currentPrice = computed(() => Number(props.product.price))
const oldPrice = computed(() => props.product.old_price ? Number(props.product.old_price) : 0)
const salePercentage = computed(() => {
  if (!oldPrice.value || oldPrice.value <= currentPrice.value) {
    return 0
  }

  return Math.round(((oldPrice.value - currentPrice.value) / oldPrice.value) * 100)
})
const hasHoverImage = computed(() => Boolean(props.product.images?.[1]?.url))
const requiresOptions = computed(() => props.product.has_colours || props.product.has_sizes || props.product.has_weights)
const canAddToCart = computed(() => props.product.status !== 'out_of_stock' && (requiresOptions.value || props.product.quantity > 0))

const addProductToCart = async () => {
  if (!canAddToCart.value) {
    return
  }

  if (requiresOptions.value) {
    await navigateTo(productLink.value)
    return
  }

  addItem({
    product_id: props.product.id,
    title: props.product.title,
    sku: props.product.sku,
    price: currentPrice.value,
    image: props.product.images?.[0]?.url || '',
    quantity: 1,
  })
}
</script>

<template>
  <article class="product-card" :class="{ 'product-card--has-hover-image': hasHoverImage }">
    <NuxtLink :to="productLink" class="product-card-image">
      <img v-if="product.images?.[0]?.url" class="product-card-image-primary" :src="product.images[0].url"
        :alt="product.title">
      <img v-if="product.images?.[1]?.url" class="product-card-image-secondary" :src="product.images[1].url"
        :alt="product.title">
      <span v-if="!product.images?.[0]?.url" class="product-card-placeholder">No image</span>
      <span v-if="salePercentage" class="product-card-sale">{{ salePercentage }}% OFF</span>
      <button type="button" class="product-card-cart-button" :disabled="!canAddToCart"
        :aria-label="requiresOptions ? 'Select product options' : 'Add to cart'" @click="addProductToCart">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7.1 19.4a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Zm10.2 0a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4ZM2.5 2h2.7l2.5 12.1h8.5l2.2-7.1H8.2L7.9 5.3h12.8l-3.1 10.5H6.3L4 3.7H2.5V2Z" />
        </svg>
        <span>Add to Cart</span>
      </button>
    </NuxtLink>

    <button type="button" class="product-card-wishlist"
      :class="{ 'product-card-wishlist--active': hasItem(product.id), 'product-card-wishlist--with-sale': salePercentage }"
      :aria-label="hasItem(product.id) ? 'Remove from wishlist' : 'Add to wishlist'" @click="toggleProduct(product)">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 21.1 10.6 19.8C5.6 15.3 2.5 12.5 2.5 8.9 2.5 6 4.8 3.7 7.7 3.7 9.3 3.7 10.9 4.5 12 5.8 13.1 4.5 14.7 3.7 16.3 3.7 19.2 3.7 21.5 6 21.5 8.9 21.5 12.5 18.4 15.3 13.4 19.8L12 21.1Z" />
      </svg>
    </button>

    <span class="product-card-content">
      <span class="product-card-price-row">
        <NuxtLink :to="productLink" class="product-card-title">
          <h4>{{ product.title }}</h4>
        </NuxtLink>
        <span class="product-card-prices">
          <p>Rs. {{ currentPrice.toLocaleString() }}</p>
          <del v-if="oldPrice">Rs. {{ oldPrice.toLocaleString() }}</del>
        </span>
      </span>

    </span>
  </article>
</template>
