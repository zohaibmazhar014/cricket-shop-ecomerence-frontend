<script setup lang="ts">
import type { ShopShippingMethod } from '~/composables/useShop'

definePageMeta({ middleware: 'auth' })

const { clearCart, items, subtotal } = useCart()
const { getErrorMessage } = useAuth()
const { createOrder, listShippingMethods } = useShop()

const error = ref('')
const message = ref('')
const pending = ref(false)
const shippingLoading = ref(true)
const shippingMethods = ref<ShopShippingMethod[]>([])
const screenshot = ref<File | null>(null)
const form = reactive({
  fullname: '',
  address_line_1: '',
  address_line_2: '',
  city: '',
  state: '',
  zip: '',
  country: '',
  phone_number: '',
  shipping_method: '',
  payment_method: 'cod',
  bank_deposit_name: '',
})

const shippingPrice = computed(() => {
  const method = shippingMethods.value.find((item) => String(item.id) === form.shipping_method)

  return method ? Number(method.charge) : 0
})
const total = computed(() => subtotal.value + shippingPrice.value)

const loadShippingMethods = async () => {
  shippingLoading.value = true
  error.value = ''

  try {
    shippingMethods.value = await listShippingMethods()
    form.shipping_method = shippingMethods.value[0] ? String(shippingMethods.value[0].id) : ''
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    shippingLoading.value = false
  }
}

const onScreenshotChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  screenshot.value = target.files?.[0] || null
}

const submit = async () => {
  if (!items.value.length) {
    error.value = 'Your cart is empty.'
    return
  }

  if (!form.shipping_method) {
    error.value = 'Please select a shipping method.'
    return
  }

  pending.value = true
  error.value = ''
  message.value = ''

  const payload = new FormData()
  Object.entries(form).forEach(([key, value]) => payload.append(key, value))
  items.value.forEach((item, index) => {
    payload.append(`items[${index}][product_id]`, String(item.product_id))
    payload.append(`items[${index}][quantity]`, String(item.quantity))
    if (item.colour) {
      payload.append(`items[${index}][colour]`, item.colour)
    }
    if (item.size) {
      payload.append(`items[${index}][size]`, item.size)
    }
    if (item.weight) {
      payload.append(`items[${index}][weight]`, item.weight)
    }
  })

  if (screenshot.value) {
    payload.append('transaction_screenshot', screenshot.value)
  }

  try {
    const response = await createOrder(payload)
    clearCart()
    message.value = `${response.message} Order number: ${response.order.order_number}`
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    pending.value = false
  }
}

onMounted(loadShippingMethods)
</script>

<template>
  <section class="checkout-page">
    <div class="checkout-page__header">
      <span>Secure checkout</span>
      <h1>Checkout</h1>
      <p>Complete your address, shipping method, and payment details.</p>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="checkout-layout">
      <form class="checkout-form" @submit.prevent="submit">
        <section>
          <h2>Address</h2>
          <div class="checkout-form__grid">
            <label><span>Full name</span><input v-model="form.fullname" type="text" required></label>
            <label><span>Phone number</span><input v-model="form.phone_number" type="tel" required></label>
            <label><span>Address line 1</span><input v-model="form.address_line_1" type="text" required></label>
            <label><span>Address line 2</span><input v-model="form.address_line_2" type="text"></label>
            <label><span>City</span><input v-model="form.city" type="text" required></label>
            <label><span>State</span><input v-model="form.state" type="text" required></label>
            <label><span>Zip</span><input v-model="form.zip" type="text" required></label>
            <label><span>Country</span><input v-model="form.country" type="text" required></label>
          </div>
        </section>

        <section>
          <h2>Shipping Method</h2>
          <div class="checkout-radios">
            <p v-if="shippingLoading">Loading shipping methods...</p>
            <p v-else-if="!shippingMethods.length">No shipping methods are available right now.</p>
            <template v-else>
              <label v-for="shippingMethod in shippingMethods" :key="shippingMethod.id">
                <input v-model="form.shipping_method" type="radio" :value="String(shippingMethod.id)">
                {{ shippingMethod.name }} - Rs. {{ Number(shippingMethod.charge).toLocaleString() }}
              </label>
            </template>
          </div>
        </section>

        <section>
          <h2>Payment Method</h2>
          <div class="checkout-radios">
            <label><input v-model="form.payment_method" type="radio" value="cod"> COD</label>
            <label><input v-model="form.payment_method" type="radio" value="bank_deposit"> Bank Deposit</label>
          </div>

          <div v-if="form.payment_method === 'bank_deposit'" class="checkout-form__grid">
            <label><span>Name</span><input v-model="form.bank_deposit_name" type="text" required></label>
            <label><span>Transaction screenshot</span><input type="file" accept="image/*" required @change="onScreenshotChange"></label>
          </div>
        </section>

        <button class="button button--primary" type="submit" :disabled="pending || !items.length || !shippingMethods.length">
          {{ pending ? 'Placing order...' : 'Order Now' }}
        </button>
      </form>

      <aside class="checkout-summary">
        <h2>Order Summary</h2>
        <article v-for="item in items" :key="`${item.product_id}-${item.colour}-${item.size}-${item.weight}`">
          <img :src="item.image" :alt="item.title">
          <div>
            <strong>{{ item.title }}</strong>
            <span>Qty {{ item.quantity }}</span>
            <small v-if="item.colour">Colour: {{ item.colour }}</small>
            <small v-if="item.size">Size: {{ item.size }}</small>
            <small v-if="item.weight">Weight: {{ item.weight }}</small>
          </div>
          <b>Rs. {{ (item.price * item.quantity).toLocaleString() }}</b>
        </article>
        <div class="checkout-summary__totals">
          <span>Subtotal <strong>Rs. {{ subtotal.toLocaleString() }}</strong></span>
          <span>Shipping <strong>Rs. {{ shippingPrice.toLocaleString() }}</strong></span>
          <span>Total <strong>Rs. {{ total.toLocaleString() }}</strong></span>
        </div>
      </aside>
    </div>
  </section>
</template>
