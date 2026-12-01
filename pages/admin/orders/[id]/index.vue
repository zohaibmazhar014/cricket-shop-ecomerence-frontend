<script setup lang="ts">
import type { AdminOrder, AdminOrderStatus } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { getOrder, updateOrderStatus } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const statusLabels: Record<AdminOrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
}

const order = ref<AdminOrder | null>(null)
const statuses = ref<AdminOrderStatus[]>([])
const status = ref<AdminOrderStatus>('pending')
const error = ref('')
const message = ref('')
const loading = ref(true)
const pending = ref(false)
const orderId = computed(() => String(route.params.id))

const formatDate = (date: string) => new Date(date).toLocaleString()
const formatPrice = (price: string) => Number(price).toLocaleString()

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await getOrder(orderId.value)
    order.value = response.order
    statuses.value = response.statuses
    status.value = response.order.status
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const saveStatus = async () => {
  if (!order.value) {
    return
  }

  pending.value = true
  error.value = ''
  message.value = ''

  try {
    const response = await updateOrderStatus(order.value.id, status.value)
    order.value = response.order
    status.value = response.order.status
    message.value = response.message
    await $toast.success(response.message)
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
  <section class="admin-page admin-management admin-management--wide">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Sales</span>
        <h1>Order Details</h1>
        <p>View the full customer order details and update fulfillment status.</p>
      </div>
      <NuxtLink to="/admin/orders" class="btn btn-md btn-primary">Back to Orders</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <p v-if="loading" class="admin-management__empty">Loading order...</p>

    <div v-else-if="order" class="admin-order-detail">
      <article class="admin-order-card admin-order-card--summary">
        <div>
          <span>Order #</span>
          <strong>{{ order.order_number }}</strong>
        </div>
        <div>
          <span>Placed At</span>
          <strong>{{ formatDate(order.created_at) }}</strong>
        </div>
        <div>
          <span>Total</span>
          <strong>Rs. {{ formatPrice(order.total) }}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong>{{ statusLabels[order.status] }}</strong>
        </div>
      </article>

      <article class="admin-order-card">
        <div class="admin-table-card__header">
          <h2>Update Status</h2>
        </div>
        <form class="admin-status-form admin-status-form--wide" @submit.prevent="saveStatus">
          <select v-model="status" class="form-control">
            <option v-for="item in statuses" :key="item" :value="item">{{ statusLabels[item] }}</option>
          </select>
          <button class="btn btn-md btn-primary" type="submit" :disabled="pending">{{ pending ? 'Updating...' : 'Update Status' }}</button>
        </form>
      </article>

      <div class="admin-order-detail__grid">
        <article class="admin-order-card">
          <h2>Customer</h2>
          <dl>
            <div><dt>Name</dt><dd>{{ order.fullname }}</dd></div>
            <div><dt>Email</dt><dd>{{ order.user?.email || '-' }}</dd></div>
            <div><dt>Phone</dt><dd>{{ order.phone_number }}</dd></div>
          </dl>
        </article>

        <article class="admin-order-card">
          <h2>Address</h2>
          <dl>
            <div><dt>Line 1</dt><dd>{{ order.address_line_1 }}</dd></div>
            <div v-if="order.address_line_2"><dt>Line 2</dt><dd>{{ order.address_line_2 }}</dd></div>
            <div><dt>City</dt><dd>{{ order.city }}</dd></div>
            <div><dt>State</dt><dd>{{ order.state }}</dd></div>
            <div><dt>Zip</dt><dd>{{ order.zip }}</dd></div>
            <div><dt>Country</dt><dd>{{ order.country }}</dd></div>
          </dl>
        </article>

        <article class="admin-order-card">
          <h2>Payment & Shipping</h2>
          <dl>
            <div><dt>Shipping</dt><dd>{{ order.shipping_method }}</dd></div>
            <div><dt>Payment</dt><dd>{{ order.payment_method.replace('_', ' ') }}</dd></div>
            <div v-if="order.bank_deposit_name"><dt>Bank Name</dt><dd>{{ order.bank_deposit_name }}</dd></div>
            <div v-if="order.transaction_screenshot_url"><dt>Screenshot</dt><dd><a :href="order.transaction_screenshot_url" target="_blank">View Screenshot</a></dd></div>
          </dl>
        </article>

        <article class="admin-order-card">
          <h2>Totals</h2>
          <dl>
            <div><dt>Subtotal</dt><dd>Rs. {{ formatPrice(order.subtotal) }}</dd></div>
            <div><dt>Shipping</dt><dd>Rs. {{ formatPrice(order.shipping_total) }}</dd></div>
            <div><dt>Total</dt><dd>Rs. {{ formatPrice(order.total) }}</dd></div>
          </dl>
        </article>
      </div>

      <article class="admin-table-card">
        <div class="admin-table-card__header">
          <h2>Products</h2>
        </div>
        <table class="admin-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>SKU</th>
              <th>Quantity</th>
              <th>Color</th>
              <th>Size</th>
              <th>Weight</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in order.items" :key="item.id">
              <td>{{ item.product_title }}</td>
              <td>{{ item.sku }}</td>
              <td>{{ item.quantity }}</td>
              <td>{{ item.colour || '-' }}</td>
              <td>{{ item.size || '-' }}</td>
              <td>{{ item.weight || '-' }}</td>
              <td>Rs. {{ formatPrice(item.unit_price) }}</td>
              <td>Rs. {{ formatPrice(item.total) }}</td>
            </tr>
          </tbody>
        </table>
      </article>
    </div>
  </section>
</template>
