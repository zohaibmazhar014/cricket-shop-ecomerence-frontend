<script setup lang="ts">
import type { AdminOrder, AdminOrderStatus } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { listOrders, updateOrderStatus } = useAdminResources()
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

const orders = ref<AdminOrder[]>([])
const statuses = ref<AdminOrderStatus[]>([])
const statusDrafts = reactive<Record<number, AdminOrderStatus>>({})
const error = ref('')
const message = ref('')
const loading = ref(true)
const updatingId = ref<number | null>(null)

const formatDate = (date: string) => new Date(date).toLocaleString()
const formatPrice = (price: string) => Number(price).toLocaleString()
const productNames = (order: AdminOrder) => order.items.map((item) => item.product_title).join(', ')
const productQuantity = (order: AdminOrder) => order.items.reduce((total, item) => total + item.quantity, 0)
const productVariants = (order: AdminOrder) => {
  const variants = order.items.flatMap((item) => [item.colour, item.size, item.weight].filter(Boolean))

  return variants.length ? variants.join(', ') : '-'
}

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await listOrders()
    orders.value = response.orders
    statuses.value = response.statuses
    orders.value.forEach((order) => {
      statusDrafts[order.id] = order.status
    })
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const saveStatus = async (order: AdminOrder) => {
  updatingId.value = order.id
  error.value = ''
  message.value = ''

  try {
    const response = await updateOrderStatus(order.id, statusDrafts[order.id])
    const index = orders.value.findIndex((item) => item.id === order.id)

    if (index !== -1) {
      orders.value[index] = response.order
      statusDrafts[order.id] = response.order.status
    }

    message.value = response.message
    await $toast.success(response.message)
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    updatingId.value = null
  }
}

onMounted(loadData)
</script>

<template>
  <section class="admin-page admin-management admin-management--wide">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Sales</span>
        <h1>Orders</h1>
        <p>Review customer orders, products, quantities, variants, totals, and fulfillment status.</p>
      </div>
      <button type="button" class="btn btn-md btn-primary" @click="loadData">Refresh</button>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All orders</h2>
      </div>

      <p v-if="loading" class="admin-management__empty">Loading orders...</p>
      <p v-else-if="!orders.length" class="admin-management__empty">No orders found.</p>

      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>Customer Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Product Name</th>
            <th>Product Quantity</th>
            <th>Color / Size</th>
            <th>Total Price</th>
            <th>Order Status</th>
            <th>Placed At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id">
            <td>{{ order.order_number }}</td>
            <td>{{ order.fullname }}</td>
            <td>{{ order.user?.email || '-' }}</td>
            <td>{{ order.phone_number }}</td>
            <td>{{ productNames(order) }}</td>
            <td>{{ productQuantity(order) }}</td>
            <td>{{ productVariants(order) }}</td>
            <td>Rs. {{ formatPrice(order.total) }}</td>
            <td>
              <form class="admin-status-form" @submit.prevent="saveStatus(order)">
                <select v-model="statusDrafts[order.id]" class="form-control">
                  <option v-for="status in statuses" :key="status" :value="status">{{ statusLabels[status] }}</option>
                </select>
                <button class="btn btn-sm btn-primary" type="submit" :disabled="updatingId === order.id">
                  {{ updatingId === order.id ? 'Updating...' : 'Update' }}
                </button>
              </form>
            </td>
            <td>{{ formatDate(order.created_at) }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/orders/${order.id}`">View</NuxtLink>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
