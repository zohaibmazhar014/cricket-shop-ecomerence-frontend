<script setup lang="ts">
import type { ProfileOrder } from '~/composables/useProfile'

definePageMeta({
  middleware: 'auth',
})

type TimelineStep = {
  value: string
  label: string
}

const route = useRoute()
const { getOrder } = useProfile()
const { getErrorMessage } = useAuth()

const timelineSteps: TimelineStep[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
]
const terminalSteps: Record<string, string> = {
  cancelled: 'Cancelled',
  returned: 'Returned',
}

const order = ref<ProfileOrder | null>(null)
const error = ref('')
const loading = ref(true)
const orderId = computed(() => String(route.params.id))
const activeStepIndex = computed(() => timelineSteps.findIndex((step) => step.value === order.value?.status))
const visibleSteps = computed(() => {
  if (order.value?.status && terminalSteps[order.value.status]) {
    return [
      timelineSteps[0],
      { value: order.value.status, label: terminalSteps[order.value.status] },
    ]
  }

  return timelineSteps
})

const formatDate = (date: string) => new Date(date).toLocaleString()
const formatPrice = (price: string) => Number(price).toLocaleString()
const isStepDone = (index: number, value: string) => {
  if (order.value?.status && terminalSteps[order.value.status]) {
    return value === 'pending' || value === order.value.status
  }

  return activeStepIndex.value >= index
}

const loadOrder = async () => {
  loading.value = true
  error.value = ''

  try {
    order.value = await getOrder(orderId.value)
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

onMounted(loadOrder)
</script>

<template>
  <section class="profile-page profile-page--wide">
    <div class="profile-page__header">
      <div>
        <span class="profile-page__eyebrow">Track order</span>
        <h1>{{ order ? order.order_number : 'Order Tracking' }}</h1>
        <p>Follow your order status from placement through delivery.</p>
      </div>
      <NuxtLink to="/profile/orders" class="button button--secondary">Back to Orders</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <p v-if="loading" class="profile-page__empty">Loading tracking details...</p>

    <div v-else-if="order" class="profile-track">
      <article class="profile-track__summary">
        <div>
          <span>Current Status</span>
          <strong>{{ terminalSteps[order.status] || timelineSteps.find((step) => step.value === order.status)?.label || order.status }}</strong>
        </div>
        <div>
          <span>Placed At</span>
          <strong>{{ formatDate(order.created_at) }}</strong>
        </div>
        <div>
          <span>Total</span>
          <strong>Rs. {{ formatPrice(order.total) }}</strong>
        </div>
      </article>

      <article class="profile-track__card">
        <h2>Order Status Timeline</h2>
        <div class="profile-track-timeline">
          <div v-for="(step, index) in visibleSteps" :key="step.value" class="profile-track-timeline__item" :class="{ 'profile-track-timeline__item--done': isStepDone(index, step.value), 'profile-track-timeline__item--terminal': terminalSteps[step.value] }">
            <span>{{ index + 1 }}</span>
            <div>
              <strong>{{ step.label }}</strong>
              <small v-if="step.value === order.status">Current status</small>
              <small v-else-if="isStepDone(index, step.value)">Completed</small>
              <small v-else>Waiting</small>
            </div>
          </div>
        </div>
      </article>

      <div class="profile-track__grid">
        <article class="profile-track__card">
          <h2>Delivery</h2>
          <dl>
            <div><dt>Name</dt><dd>{{ order.fullname }}</dd></div>
            <div><dt>Phone</dt><dd>{{ order.phone_number }}</dd></div>
            <div><dt>Address</dt><dd>{{ order.address_line_1 }}{{ order.address_line_2 ? `, ${order.address_line_2}` : '' }}</dd></div>
            <div><dt>City</dt><dd>{{ order.city }}, {{ order.state }}, {{ order.country }}</dd></div>
          </dl>
        </article>

        <article class="profile-track__card">
          <h2>Payment</h2>
          <dl>
            <div><dt>Shipping</dt><dd>{{ order.shipping_method }}</dd></div>
            <div><dt>Payment</dt><dd>{{ order.payment_method.replace('_', ' ') }}</dd></div>
            <div><dt>Subtotal</dt><dd>Rs. {{ formatPrice(order.subtotal) }}</dd></div>
            <div><dt>Shipping Total</dt><dd>Rs. {{ formatPrice(order.shipping_total) }}</dd></div>
          </dl>
        </article>
      </div>

      <article class="profile-track__card">
        <h2>Products</h2>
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
      </article>
    </div>
  </section>
</template>
