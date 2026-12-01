import type { Blog, Product, ProductCategory, ShippingMethod } from './useAdminResources'

export type ShopShippingMethod = Pick<ShippingMethod, 'id' | 'name' | 'slug' | 'description' | 'charge'>

export type InstagramPost = {
  id: string
  caption: string
  media_type: string | null
  media_url: string | null
  thumbnail_url: string | null
  permalink: string
  timestamp: string | null
  username: string
}

type ProductFilters = {
  category?: string
  search?: string
  min_price?: string
  max_price?: string
  featured?: string
  new_arrival?: string
}

export type CheckoutResponse = {
  message: string
  order: {
    id: number
    order_number: string
    total: string
  }
}

export const useShop = () => {
  const { apiFetch } = useAuth()

  const listShopProducts = async (filters: ProductFilters = {}) => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      }
    })
    const query = params.toString()
    const response = await apiFetch<{ products: Product[]; categories: ProductCategory[] }>(`/shop/products${query ? `?${query}` : ''}`)

    return response
  }

  const getShopProduct = async (id: number | string) => {
    const response = await apiFetch<{ product: Product }>(`/shop/products/${id}`)
    return response.product
  }

  const listShippingMethods = async () => {
    const response = await apiFetch<{ shipping_methods: ShopShippingMethod[] }>('/shipping-methods')
    return response.shipping_methods
  }

  const listBlogs = async () => {
    const response = await apiFetch<{ blogs: Blog[] }>('/blogs')
    return response.blogs
  }

  const listInstagramFeed = async () => {
    return apiFetch<{ handle: string; posts: InstagramPost[] }>('/instagram-feed')
  }

  const createOrder = async (payload: FormData) => {
    return apiFetch<CheckoutResponse>('/checkout/orders', {
      method: 'POST',
      body: payload,
    })
  }

  return {
    listShopProducts,
    getShopProduct,
    listShippingMethods,
    listBlogs,
    listInstagramFeed,
    createOrder,
  }
}
