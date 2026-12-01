<script setup lang="ts">
import type { ProfileOrder } from '~/composables/useProfile'

definePageMeta({
  middleware: 'auth',
})

const { listOrders } = useProfile()
const { getErrorMessage } = useAuth()

const orders = ref<ProfileOrder[]>([])
const error = ref('')
const loading = ref(true)

const formatDate = (date: string) => new Date(date).toLocaleDateString()
const formatPrice = (price: string) => Number(price).toLocaleString()

const loadOrders = async () => {
  loading.value = true
  error.value = ''

  try {
    orders.value = await listOrders()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

onMounted(loadOrders)
</script>

<template>
  <section class="profile-page profile-page--wide">
    <div class="profile-page__header">
      <div>
        <span class="profile-page__eyebrow">My account</span>
        <h1>Order History</h1>
        <p>Track your past cricket gear purchases, delivery methods, totals, and item details.</p>
      </div>
      <NuxtLink to="/profile" class="button button--secondary">Back to Profile</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <p v-if="loading" class="profile-page__empty">Loading orders...</p>
    <p v-else-if="!orders.length" class="profile-page__empty">You have not placed any orders yet.</p>

    <div v-else class="profile-orders">
      <article v-for="order in orders" :key="order.id" class="profile-order-card">
        <div class="profile-order-card__header">
          <div>
            <span>{{ order.order_number }}</span>
            <h2>Rs. {{ formatPrice(order.total) }}</h2>
          </div>
          <div>
            <strong>{{ order.status }}</strong>
            <small>{{ formatDate(order.created_at) }}</small>
          </div>
        </div>

        <div class="profile-order-card__meta">
          <span>Shipping: {{ order.shipping_method }}</span>
          <span>Payment: {{ order.payment_method.replace('_', ' ') }}</span>
          <span>Delivery: {{ order.city }}, {{ order.country }}</span>
        </div>

        <div class="profile-order-card__items">
          <article v-for="item in order.items" :key="item.id">
            <div>
              <strong>{{ item.product_title }}</strong>
              <span>{{ item.sku }}</span>
              <small v-if="item.colour">Colour: {{ item.colour }}</small>
              <small v-if="item.size">Size: {{ item.size }}</small>
              <small v-if="item.weight">Weight: {{ item.weight }}</small>
            </div>
            <span>Qty {{ item.quantity }}</span>
            <b>Rs. {{ formatPrice(item.total) }}</b>
          </article>
        </div>

        <div class="profile-order-card__totals">
          <span>Subtotal <strong>Rs. {{ formatPrice(order.subtotal) }}</strong></span>
          <span>Shipping <strong>Rs. {{ formatPrice(order.shipping_total) }}</strong></span>
          <span>Total <strong>Rs. {{ formatPrice(order.total) }}</strong></span>
        </div>

        <div class="profile-order-card__actions">
          <NuxtLink :to="`/profile/orders/${order.id}`" class="button button--primary">Track Order</NuxtLink>
        </div>
      </article>
    </div>
  </section>
</template>
