import type { Product } from './useAdminResources'

export type WishlistItem = {
  product_id: number
  title: string
  sku: string
  price: number
  old_price: number | null
  image: string
  category: string
  quantity: number
  status: string
  has_colours: boolean
  has_sizes: boolean
  has_weights: boolean
}

const toWishlistItem = (product: Product): WishlistItem => ({
  product_id: product.id,
  title: product.title,
  sku: product.sku,
  price: Number(product.price),
  old_price: product.old_price ? Number(product.old_price) : null,
  image: product.images?.[0]?.url || '',
  category: product.category?.name || 'Cricket Gear',
  quantity: product.quantity,
  status: product.status,
  has_colours: product.has_colours,
  has_sizes: product.has_sizes,
  has_weights: product.has_weights,
})

export const useWishlist = () => {
  const items = useCookie<WishlistItem[]>('cricket_wishlist', {
    default: () => [],
    sameSite: 'lax',
  })

  const hasItem = (productId: number) => items.value.some((item) => item.product_id === productId)

  const addProduct = (product: Product) => {
    if (hasItem(product.id)) {
      return
    }

    items.value = [toWishlistItem(product), ...items.value]
  }

  const removeItem = (productId: number) => {
    items.value = items.value.filter((item) => item.product_id !== productId)
  }

  const toggleProduct = (product: Product) => {
    if (hasItem(product.id)) {
      removeItem(product.id)
      return
    }

    addProduct(product)
  }

  return {
    items,
    count: computed(() => items.value.length),
    hasItem,
    addProduct,
    removeItem,
    toggleProduct,
  }
}
