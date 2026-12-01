<script setup lang="ts">
import type { WishlistItem } from '~/composables/useWishlist'

const { items, removeItem } = useWishlist()
const { addItem } = useCart()

const productLink = (item: WishlistItem) => `/products/${item.product_id}`
const requiresOptions = (item: WishlistItem) => item.has_colours || item.has_sizes || item.has_weights
const canAddToCart = (item: WishlistItem) => item.status !== 'out_of_stock' && (requiresOptions(item) || item.quantity > 0)
const salePercentage = (item: WishlistItem) => {
  if (!item.old_price || item.old_price <= item.price) {
    return 0
  }

  return Math.round(((item.old_price - item.price) / item.old_price) * 100)
}

const addWishlistItemToCart = async (item: WishlistItem) => {
  if (!canAddToCart(item)) {
    return
  }

  if (requiresOptions(item)) {
    await navigateTo(productLink(item))
    return
  }

  addItem({
    product_id: item.product_id,
    title: item.title,
    sku: item.sku,
    price: item.price,
    image: item.image,
    quantity: 1,
  })
}
</script>

<template>
  <section class="wishlist-page">
    <div class="wishlist-page__header">
      <span>Saved Gear</span>
      <h1>Wishlist</h1>
      <p>Keep your favorite cricket products in one place and add them to cart when you are ready.</p>
    </div>

    <div v-if="!items.length" class="wishlist-page__empty">
      <h2>Your wishlist is empty.</h2>
      <p>Save products from Featured Products or New Arrivals to see them here.</p>
      <NuxtLink to="/shop" class="button button--primary">Shop Products</NuxtLink>
    </div>

    <div v-else class="wishlist-page__grid">
      <article v-for="item in items" :key="item.product_id" class="wishlist-card">
        <NuxtLink :to="productLink(item)" class="wishlist-card__image">
          <img v-if="item.image" :src="item.image" :alt="item.title">
          <span v-else>No image</span>
          <b v-if="salePercentage(item)">{{ salePercentage(item) }}% OFF</b>
        </NuxtLink>

        <div class="wishlist-card__content">
          <span>{{ item.category }}</span>
          <NuxtLink :to="productLink(item)">
            <h2>{{ item.title }}</h2>
          </NuxtLink>
          <p>{{ item.sku }}</p>
          <div class="wishlist-card__price">
            <strong>Rs. {{ item.price.toLocaleString() }}</strong>
            <del v-if="item.old_price">Rs. {{ item.old_price.toLocaleString() }}</del>
          </div>
          <div class="wishlist-card__actions">
            <button type="button" class="button button--primary" :disabled="!canAddToCart(item)" @click="addWishlistItemToCart(item)">
              {{ requiresOptions(item) ? 'Choose Options' : 'Add to Cart' }}
            </button>
            <button type="button" class="button button--secondary" @click="removeItem(item.product_id)">Remove</button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
