<script setup lang="ts">
import type { Product, ProductCategory, ProductColour, ProductSize, ProductWeight } from '~/composables/useAdminResources'

const props = defineProps<{
  product?: Product | null
  categories: ProductCategory[]
  colours: ProductColour[]
  sizes: ProductSize[]
  weights: ProductWeight[]
  pending: boolean
  loading?: boolean
  submitLabel: string
}>()

const emit = defineEmits<{
  submit: [payload: FormData]
}>()

const statuses = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active / Published' },
  { value: 'inactive', label: 'Inactive / Disabled' },
  { value: 'out_of_stock', label: 'Out of Stock' },
  { value: 'pending_review', label: 'Pending Review' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'archived', label: 'Archived / Deleted' },
]

const form = reactive({
  product_category_id: '',
  title: '',
  sku: '',
  short_description: '',
  long_description: '',
  price: '',
  old_price: '',
  featured: false,
  new_arrival: false,
  quantity: 0,
  has_colours: false,
  has_sizes: false,
  has_weights: false,
  seo_title: '',
  seo_description: '',
  seo_keywords: '',
  status: 'draft',
  scheduled_at: '',
})
const files = ref<File[]>([])
const removeImages = ref<number[]>([])
const colourRows = ref<Array<{ product_colour_id: number; name: string; selected: boolean; quantity: number }>>([])
const sizeRows = ref<Array<{ product_size_id: number; name: string; selected: boolean; quantity: number }>>([])
const weightRows = ref<Array<{ product_weight_id: number; name: string; selected: boolean; quantity: number }>>([])
const colourStockQuantity = computed(() => colourRows.value.filter((row) => row.selected).reduce((total, row) => total + Number(row.quantity || 0), 0))

const fillRows = () => {
  colourRows.value = props.colours.map((colour) => {
    const stock = props.product?.colour_stocks?.find((item) => item.product_colour_id === colour.id)

    return {
      product_colour_id: colour.id,
      name: colour.name,
      selected: Boolean(stock),
      quantity: stock?.quantity || 0,
    }
  })
  sizeRows.value = props.sizes.map((size) => {
    const stock = props.product?.size_stocks?.find((item) => item.product_size_id === size.id)

    return {
      product_size_id: size.id,
      name: size.name,
      selected: Boolean(stock),
      quantity: stock?.quantity || 0,
    }
  })
  weightRows.value = props.weights.map((weight) => {
    const stock = props.product?.weight_stocks?.find((item) => item.product_weight_id === weight.id)

    return {
      product_weight_id: weight.id,
      name: weight.unit ? `${weight.name} (${weight.value || ''}${weight.unit})` : weight.name,
      selected: Boolean(stock),
      quantity: stock?.quantity || 0,
    }
  })
}

const fillForm = () => {
  if (!props.product) {
    form.product_category_id = props.categories[0]?.id ? String(props.categories[0].id) : ''
    fillRows()
    return
  }

  form.product_category_id = String(props.product.product_category_id)
  form.title = props.product.title
  form.sku = props.product.sku
  form.short_description = props.product.short_description || ''
  form.long_description = props.product.long_description || ''
  form.price = props.product.price
  form.old_price = props.product.old_price || ''
  form.featured = props.product.featured
  form.new_arrival = props.product.new_arrival
  form.quantity = props.product.quantity
  form.has_colours = props.product.has_colours
  form.has_sizes = props.product.has_sizes
  form.has_weights = props.product.has_weights
  form.seo_title = props.product.seo_title || ''
  form.seo_description = props.product.seo_description || ''
  form.seo_keywords = props.product.seo_keywords || ''
  form.status = props.product.status
  form.scheduled_at = props.product.scheduled_at ? props.product.scheduled_at.slice(0, 16) : ''
  fillRows()
}

const onFilesChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  files.value = Array.from(target.files || [])
}

const submit = () => {
  if (form.has_colours) {
    form.quantity = colourStockQuantity.value
  }

  const payload = new FormData()
  Object.entries(form).forEach(([key, value]) => {
    payload.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value ?? ''))
  })
  files.value.forEach((file) => payload.append('images[]', file))
  removeImages.value.forEach((id) => payload.append('remove_images[]', String(id)))

  if (form.has_colours) {
    colourRows.value.filter((row) => row.selected).forEach((row, index) => {
      payload.append(`colours[${index}][product_colour_id]`, String(row.product_colour_id))
      payload.append(`colours[${index}][quantity]`, String(row.quantity))
    })
  }

  if (form.has_sizes) {
    sizeRows.value.filter((row) => row.selected).forEach((row, index) => {
      payload.append(`sizes[${index}][product_size_id]`, String(row.product_size_id))
      payload.append(`sizes[${index}][quantity]`, String(row.quantity))
    })
  }

  if (form.has_weights) {
    weightRows.value.filter((row) => row.selected).forEach((row, index) => {
      payload.append(`weights[${index}][product_weight_id]`, String(row.product_weight_id))
      payload.append(`weights[${index}][quantity]`, String(row.quantity))
    })
  }

  emit('submit', payload)
}

watch(() => [props.product, props.categories, props.colours, props.sizes, props.weights], fillForm, { immediate: true, deep: true })
watch([() => form.has_colours, colourStockQuantity], () => {
  if (form.has_colours) {
    form.quantity = colourStockQuantity.value
  }
})
</script>

<template>
  <form class="admin-form catalog-product-form" @submit.prevent="submit">
    <p v-if="loading" class="admin-management__empty">Loading product data...</p>

    <template v-else>
      <section class="catalog-form-section">
        <h2>Product Details</h2>
        <div class="catalog-form-grid">
          <div class="form-group">
            <label class="form-label">Title</label>
            <input v-model="form.title" class="form-control" type="text" required>
          </div>
          <div class="form-group">
            <label class="form-label">SKU</label>
            <input v-model="form.sku" class="form-control" type="text" required>
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select v-model="form.product_category_id" class="form-control" required>
              <option value="" disabled>Select category</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select v-model="form.status" class="form-control" required>
              <option v-for="status in statuses" :key="status.value" :value="status.value">
                {{ status.label }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Price</label>
            <input v-model="form.price" class="form-control" type="number" min="0" step="0.01" required>
          </div>
          <div class="form-group">
            <label class="form-label">Old Price</label>
            <input v-model="form.old_price" class="form-control" type="number" min="0" step="0.01">
          </div>
          <div class="form-group">
            <label class="form-label">{{ form.has_colours ? 'Quantity from colours' : 'Quantity' }}</label>
            <input v-model.number="form.quantity" class="form-control" type="number" min="0" required :disabled="form.has_colours">
          </div>
          <div class="form-group">
            <label class="form-label">Scheduled At</label>
            <input v-model="form.scheduled_at" class="form-control" type="datetime-local">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Short Description</label>
          <textarea v-model="form.short_description" class="form-control form-textarea" rows="3" />
        </div>

        <div class="form-group">
          <label class="form-label">Long Description</label>
          <textarea v-model="form.long_description" class="form-control form-textarea" rows="6" />
        </div>

        <label class="admin-switch">
          <input v-model="form.featured" type="checkbox">
          <span>Featured product</span>
        </label>
        <label class="admin-switch">
          <input v-model="form.new_arrival" type="checkbox">
          <span>New arrival</span>
        </label>
      </section>

      <section class="catalog-form-section">
        <h2>Images</h2>
        <div class="form-group">
          <label class="form-label">Product Images</label>
          <input class="form-control" type="file" multiple accept="image/*" @change="onFilesChange">
        </div>
        <div v-if="product?.images?.length" class="catalog-image-grid">
          <label v-for="image in product.images" :key="image.id">
            <img :src="image.url" :alt="product.title">
            <span><input v-model="removeImages" type="checkbox" :value="image.id"> Remove</span>
          </label>
        </div>
      </section>

      <section class="catalog-form-section">
        <label class="admin-switch">
          <input v-model="form.has_colours" type="checkbox">
          <span>Enable colour stock</span>
        </label>
        <div v-if="form.has_colours" class="variant-grid">
          <div v-for="row in colourRows" :key="row.product_colour_id" class="form-group">
            <label class="form-label"><input v-model="row.selected" type="checkbox"> {{ row.name }}</label>
            <input v-model.number="row.quantity" class="form-control" type="number" min="0" :disabled="!row.selected">
          </div>
        </div>
      </section>

      <section class="catalog-form-section">
        <label class="admin-switch">
          <input v-model="form.has_sizes" type="checkbox">
          <span>Enable size stock</span>
        </label>
        <div v-if="form.has_sizes" class="variant-grid">
          <div v-for="row in sizeRows" :key="row.product_size_id" class="form-group">
            <label class="form-label"><input v-model="row.selected" type="checkbox"> {{ row.name }}</label>
            <input v-model.number="row.quantity" class="form-control" type="number" min="0" :disabled="!row.selected">
          </div>
        </div>
      </section>

      <section class="catalog-form-section">
        <label class="admin-switch">
          <input v-model="form.has_weights" type="checkbox">
          <span>Enable weight stock</span>
        </label>
        <div v-if="form.has_weights" class="variant-grid">
          <div v-for="row in weightRows" :key="row.product_weight_id" class="form-group">
            <label class="form-label"><input v-model="row.selected" type="checkbox"> {{ row.name }}</label>
            <input v-model.number="row.quantity" class="form-control" type="number" min="0" :disabled="!row.selected">
          </div>
        </div>
      </section>

      <section class="catalog-form-section">
        <h2>Product SEO</h2>
        <div class="form-group">
          <label class="form-label">SEO Title</label>
          <input v-model="form.seo_title" class="form-control" type="text">
        </div>
        <div class="form-group">
          <label class="form-label">SEO Description</label>
          <textarea v-model="form.seo_description" class="form-control form-textarea" rows="3" />
        </div>
        <div class="form-group">
          <label class="form-label">SEO Keywords</label>
          <textarea v-model="form.seo_keywords" class="form-control form-textarea" rows="3" />
        </div>
      </section>

      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Saving...' : submitLabel }}
      </button>
    </template>
  </form>
</template>
