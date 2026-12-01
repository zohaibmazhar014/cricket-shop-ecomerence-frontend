<script setup lang="ts">
import type { Product } from '~/composables/useAdminResources'

const route = useRoute()
const { addItem } = useCart()
const { getErrorMessage } = useAuth()
const { getShopProduct } = useShop()

const product = ref<Product | null>(null)
const loading = ref(true)
const error = ref('')
const quantity = ref(1)
const selectedColour = ref('')
const selectedSize = ref('')
const selectedWeight = ref('')

const selectedColourStock = computed(() => product.value?.colour_stocks?.find((stock) => stock.colour.name === selectedColour.value) || null)
const selectedSizeStock = computed(() => product.value?.size_stocks?.find((stock) => stock.size.name === selectedSize.value) || null)
const selectedWeightStock = computed(() => product.value?.weight_stocks?.find((stock) => stock.weight.name === selectedWeight.value) || null)
const maxQuantity = computed(() => {
  if (!product.value) {
    return 0
  }

  const stockQuantities = [product.value.quantity]

  if (product.value.has_colours && selectedColourStock.value) {
    stockQuantities.push(selectedColourStock.value.quantity)
  }

  if (product.value.has_sizes && selectedSizeStock.value) {
    stockQuantities.push(selectedSizeStock.value.quantity)
  }

  if (product.value.has_weights && selectedWeightStock.value) {
    stockQuantities.push(selectedWeightStock.value.quantity)
  }

  return Math.min(...stockQuantities)
})
const canAddToCart = computed(() => {
  if (!product.value || product.value.status === 'out_of_stock' || quantity.value < 1 || quantity.value > maxQuantity.value) {
    return false
  }

  if (product.value.has_colours && !selectedColour.value) {
    return false
  }

  if (product.value.has_sizes && !selectedSize.value) {
    return false
  }

  if (product.value.has_weights && !selectedWeight.value) {
    return false
  }

  return true
})

const loadProduct = async () => {
  loading.value = true
  error.value = ''

  try {
    product.value = await getShopProduct(String(route.params.id))
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const shouldShowColourStock = (quantity: number) => quantity > 0 && quantity <= 5
const colourStyle = (hexCode: string | null) => ({ background: hexCode || '#e5e7eb' })
const weightLabel = (stock: NonNullable<Product['weight_stocks']>[number]) => stock.weight.unit ? `${stock.weight.name} (${stock.weight.value || ''}${stock.weight.unit})` : stock.weight.name

const submit = () => {
  if (!product.value || !canAddToCart.value) {
    return
  }

  addItem({
    product_id: product.value.id,
    title: product.value.title,
    sku: product.value.sku,
    price: Number(product.value.price),
    image: product.value.images?.[0]?.url || '',
    quantity: quantity.value,
    colour: selectedColour.value || undefined,
    size: selectedSize.value || undefined,
    weight: selectedWeight.value || undefined,
  })
}

onMounted(loadProduct)
watch(maxQuantity, (value) => {
  if (value > 0 && quantity.value > value) {
    quantity.value = value
  }
})
</script>

<template>
  <section class="product-detail-page">
    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <p v-if="loading" class="shop-products__empty">Loading product...</p>

    <div v-else-if="product" class="product-detail">
      <div class="product-detail__gallery">
        <img v-if="product.images?.[0]?.url" :src="product.images[0].url" :alt="product.title">
        <div v-else>No image</div>
        <div v-if="product.images?.length" class="product-detail__thumbs">
          <img v-for="image in product.images" :key="image.id" :src="image.url" :alt="product.title">
        </div>
      </div>

      <div class="product-detail__content">
        <span>{{ product.category?.name }}</span>
        <h1>{{ product.title }}</h1>
        <p>{{ product.short_description }}</p>

        <div class="product-detail__price">
          <strong>Rs. {{ Number(product.price).toLocaleString() }}</strong>
          <del v-if="product.old_price">Rs. {{ Number(product.old_price).toLocaleString() }}</del>
        </div>

        <div v-if="product.has_colours" class="product-option">
          <h3>Colour</h3>
          <div class="product-colour-options">
            <label v-for="stock in product.colour_stocks" :key="stock.id" :class="{ 'product-colour-options__item--active': selectedColour === stock.colour.name, 'product-colour-options__item--disabled': stock.quantity < 1 }">
              <input v-model="selectedColour" type="radio" :value="stock.colour.name" :disabled="stock.quantity < 1">
              <span class="product-colour-options__swatch" :style="colourStyle(stock.colour.hex_code)" />
              <span>{{ stock.colour.name }}</span>
              <small v-if="stock.quantity < 1">Out of stock</small>
              <small v-else-if="shouldShowColourStock(stock.quantity)">{{ stock.quantity }} left</small>
            </label>
          </div>
        </div>

        <div v-if="product.has_sizes" class="product-option">
          <h3>Size</h3>
          <label v-for="stock in product.size_stocks" :key="stock.id" :class="{ 'product-colour-options__item--disabled': stock.quantity < 1 }">
            <input v-model="selectedSize" type="radio" :value="stock.size.name" :disabled="stock.quantity < 1">
            {{ stock.size.name }}
            <small v-if="stock.quantity < 1">Out of stock</small>
            <small v-else>({{ stock.quantity }} left)</small>
          </label>
        </div>

        <div v-if="product.has_weights" class="product-option">
          <h3>Weight</h3>
          <label v-for="stock in product.weight_stocks" :key="stock.id" :class="{ 'product-colour-options__item--disabled': stock.quantity < 1 }">
            <input v-model="selectedWeight" type="radio" :value="stock.weight.name" :disabled="stock.quantity < 1">
            {{ weightLabel(stock) }}
            <small v-if="stock.quantity < 1">Out of stock</small>
            <small v-else>({{ stock.quantity }} left)</small>
          </label>
        </div>

        <label class="product-detail__quantity">
          <span>Quantity</span>
          <input v-model.number="quantity" type="number" min="1" :max="maxQuantity">
        </label>

        <button type="button" class="button button--primary" :disabled="!canAddToCart" @click="submit">
          {{ product.status === 'out_of_stock' || maxQuantity < 1 ? 'Out of Stock' : 'Add to Cart' }}
        </button>

        <div class="product-detail__description">
          <h2>Description</h2>
          <p>{{ product.long_description || product.short_description }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
