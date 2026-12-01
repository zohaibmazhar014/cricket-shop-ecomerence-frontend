export type AdminUser = {
  id: number
  name: string
  email: string
  role: string
  created_at: string
}

export type Permission = {
  id: number
  name: string
  slug: string
  created_at: string
}

export type Role = {
  id: number
  name: string
  slug: string
  permissions: Permission[]
  created_at: string
}

export type ProductCategory = {
  id: number
  name: string
  slug: string
  description: string | null
  image_path: string | null
  image_url: string | null
  status: string
  created_at: string
}

export type ProductColour = {
  id: number
  name: string
  slug: string
  hex_code: string | null
  status: string
  created_at: string
}

export type ProductSize = {
  id: number
  name: string
  slug: string
  code: string | null
  status: string
  created_at: string
}

export type ProductWeight = {
  id: number
  name: string
  slug: string
  value: string | null
  unit: string | null
  status: string
  created_at: string
}

export type ProductImage = {
  id: number
  path: string
  url: string
  sort_order: number
}

export type Product = {
  id: number
  product_category_id: number
  title: string
  sku: string
  short_description: string | null
  long_description: string | null
  price: string
  old_price: string | null
  featured: boolean
  new_arrival: boolean
  quantity: number
  has_colours: boolean
  has_sizes: boolean
  has_weights: boolean
  seo_title: string | null
  seo_description: string | null
  seo_keywords: string | null
  status: string
  scheduled_at: string | null
  created_at: string
  category?: Pick<ProductCategory, 'id' | 'name' | 'slug'>
  images?: ProductImage[]
  colour_stocks?: Array<{ id: number; product_colour_id: number; quantity: number; colour: ProductColour }>
  size_stocks?: Array<{ id: number; product_size_id: number; quantity: number; size: ProductSize }>
  weight_stocks?: Array<{ id: number; product_weight_id: number; quantity: number; weight: ProductWeight }>
}

export type ShippingMethod = {
  id: number
  name: string
  slug: string
  description: string | null
  charge: string
  status: string
  created_at: string
}

export type Blog = {
  id: number
  title: string
  slug: string
  category: string | null
  excerpt: string | null
  description: string | null
  read_time: string | null
  cover_image_path: string | null
  cover_image_url: string | null
  featured: boolean
  status: 'draft' | 'published' | 'inactive'
  published_at: string | null
  created_at: string
}

export type AdminOrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned'

export type AdminOrderItem = {
  id: number
  product_id: number
  product_title: string
  sku: string
  colour: string | null
  size: string | null
  weight: string | null
  quantity: number
  unit_price: string
  total: string
}

export type AdminOrder = {
  id: number
  user_id: number
  order_number: string
  fullname: string
  address_line_1: string
  address_line_2: string | null
  city: string
  state: string
  zip: string
  country: string
  phone_number: string
  shipping_method: string
  payment_method: string
  bank_deposit_name: string | null
  transaction_screenshot_url: string | null
  subtotal: string
  shipping_total: string
  total: string
  status: AdminOrderStatus
  created_at: string
  user?: Pick<AdminUser, 'id' | 'name' | 'email'>
  items: AdminOrderItem[]
}

type ShippingMethodPayload = Partial<Omit<ShippingMethod, 'charge'>> & {
  charge?: string | number
}

export const useAdminResources = () => {
  const { apiFetch } = useAuth()

  const listUsers = async () => {
    const response = await apiFetch<{ users: AdminUser[] }>('/admin/users')
    return response.users
  }

  const createUser = async (payload: {
    name: string
    email: string
    role: string
    password: string
    password_confirmation: string
  }) => {
    const response = await apiFetch<{ user: AdminUser }>('/admin/users', {
      method: 'POST',
      body: payload,
    })

    return response.user
  }

  const getUser = async (id: number | string) => {
    const response = await apiFetch<{ user: AdminUser }>(`/admin/users/${id}`)
    return response.user
  }

  const updateUser = async (id: number | string, payload: {
    name: string
    email: string
    role: string
    password?: string
    password_confirmation?: string
  }) => {
    const response = await apiFetch<{ user: AdminUser }>(`/admin/users/${id}`, {
      method: 'PUT',
      body: payload,
    })

    return response.user
  }

  const deleteUser = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/users/${id}`, {
      method: 'DELETE',
    })
  }

  const listRoles = async () => {
    const response = await apiFetch<{ roles: Role[] }>('/admin/roles')
    return response.roles
  }

  const createRole = async (payload: {
    name: string
    slug: string
    permissions: number[]
  }) => {
    const response = await apiFetch<{ role: Role }>('/admin/roles', {
      method: 'POST',
      body: payload,
    })

    return response.role
  }

  const getRole = async (id: number | string) => {
    const response = await apiFetch<{ role: Role }>(`/admin/roles/${id}`)
    return response.role
  }

  const updateRole = async (id: number | string, payload: {
    name: string
    slug: string
    permissions: number[]
  }) => {
    const response = await apiFetch<{ role: Role }>(`/admin/roles/${id}`, {
      method: 'PUT',
      body: payload,
    })

    return response.role
  }

  const syncRolePermissions = async (roleId: number, permissions: number[]) => {
    const response = await apiFetch<{ role: Role }>(`/admin/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: { permissions },
    })

    return response.role
  }

  const listPermissions = async () => {
    const response = await apiFetch<{ permissions: Permission[] }>('/admin/permissions')
    return response.permissions
  }

  const createPermission = async (payload: {
    name: string
    slug: string
  }) => {
    const response = await apiFetch<{ permission: Permission }>('/admin/permissions', {
      method: 'POST',
      body: payload,
    })

    return response.permission
  }

  const getPermission = async (id: number | string) => {
    const response = await apiFetch<{ permission: Permission }>(`/admin/permissions/${id}`)
    return response.permission
  }

  const updatePermission = async (id: number | string, payload: {
    name: string
    slug: string
  }) => {
    const response = await apiFetch<{ permission: Permission }>(`/admin/permissions/${id}`, {
      method: 'PUT',
      body: payload,
    })

    return response.permission
  }

  const listProductCategories = async () => {
    const response = await apiFetch<{ categories: ProductCategory[] }>('/admin/product-categories')
    return response.categories
  }

  const createProductCategory = async (payload: FormData) => {
    const response = await apiFetch<{ category: ProductCategory }>('/admin/product-categories', {
      method: 'POST',
      body: payload,
    })

    return response.category
  }

  const getProductCategory = async (id: number | string) => {
    const response = await apiFetch<{ category: ProductCategory }>(`/admin/product-categories/${id}`)
    return response.category
  }

  const updateProductCategory = async (id: number | string, payload: FormData) => {
    const response = await apiFetch<{ category: ProductCategory }>(`/admin/product-categories/${id}`, {
      method: 'POST',
      body: payload,
    })

    return response.category
  }

  const deleteProductCategory = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/product-categories/${id}`, {
      method: 'DELETE',
    })
  }

  const listProductColours = async () => {
    const response = await apiFetch<{ colours: ProductColour[] }>('/admin/product-colours')
    return response.colours
  }

  const createProductColour = async (payload: Partial<ProductColour>) => {
    const response = await apiFetch<{ colour: ProductColour }>('/admin/product-colours', {
      method: 'POST',
      body: payload,
    })

    return response.colour
  }

  const getProductColour = async (id: number | string) => {
    const response = await apiFetch<{ colour: ProductColour }>(`/admin/product-colours/${id}`)
    return response.colour
  }

  const updateProductColour = async (id: number | string, payload: Partial<ProductColour>) => {
    const response = await apiFetch<{ colour: ProductColour }>(`/admin/product-colours/${id}`, {
      method: 'PUT',
      body: payload,
    })

    return response.colour
  }

  const deleteProductColour = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/product-colours/${id}`, {
      method: 'DELETE',
    })
  }

  const listProductSizes = async () => {
    const response = await apiFetch<{ sizes: ProductSize[] }>('/admin/product-sizes')
    return response.sizes
  }

  const createProductSize = async (payload: Partial<ProductSize>) => {
    const response = await apiFetch<{ size: ProductSize }>('/admin/product-sizes', {
      method: 'POST',
      body: payload,
    })

    return response.size
  }

  const getProductSize = async (id: number | string) => {
    const response = await apiFetch<{ size: ProductSize }>(`/admin/product-sizes/${id}`)
    return response.size
  }

  const updateProductSize = async (id: number | string, payload: Partial<ProductSize>) => {
    const response = await apiFetch<{ size: ProductSize }>(`/admin/product-sizes/${id}`, {
      method: 'PUT',
      body: payload,
    })

    return response.size
  }

  const deleteProductSize = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/product-sizes/${id}`, {
      method: 'DELETE',
    })
  }

  const listProductWeights = async () => {
    const response = await apiFetch<{ weights: ProductWeight[] }>('/admin/product-weights')
    return response.weights
  }

  const createProductWeight = async (payload: Partial<ProductWeight>) => {
    const response = await apiFetch<{ weight: ProductWeight }>('/admin/product-weights', {
      method: 'POST',
      body: payload,
    })

    return response.weight
  }

  const getProductWeight = async (id: number | string) => {
    const response = await apiFetch<{ weight: ProductWeight }>(`/admin/product-weights/${id}`)
    return response.weight
  }

  const updateProductWeight = async (id: number | string, payload: Partial<ProductWeight>) => {
    const response = await apiFetch<{ weight: ProductWeight }>(`/admin/product-weights/${id}`, {
      method: 'PUT',
      body: payload,
    })

    return response.weight
  }

  const deleteProductWeight = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/product-weights/${id}`, {
      method: 'DELETE',
    })
  }

  const listProducts = async () => {
    const response = await apiFetch<{ products: Product[] }>('/admin/products')
    return response.products
  }

  const createProduct = async (payload: FormData) => {
    const response = await apiFetch<{ product: Product }>('/admin/products', {
      method: 'POST',
      body: payload,
    })

    return response.product
  }

  const getProduct = async (id: number | string) => {
    const response = await apiFetch<{ product: Product }>(`/admin/products/${id}`)
    return response.product
  }

  const updateProduct = async (id: number | string, payload: FormData) => {
    const response = await apiFetch<{ product: Product }>(`/admin/products/${id}`, {
      method: 'POST',
      body: payload,
    })

    return response.product
  }

  const deleteProduct = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/products/${id}`, {
      method: 'DELETE',
    })
  }

  const listShippingMethods = async () => {
    const response = await apiFetch<{ shipping_methods: ShippingMethod[] }>('/admin/shipping-methods')
    return response.shipping_methods
  }

  const createShippingMethod = async (payload: ShippingMethodPayload) => {
    const response = await apiFetch<{ shipping_method: ShippingMethod }>('/admin/shipping-methods', {
      method: 'POST',
      body: payload,
    })

    return response.shipping_method
  }

  const getShippingMethod = async (id: number | string) => {
    const response = await apiFetch<{ shipping_method: ShippingMethod }>(`/admin/shipping-methods/${id}`)
    return response.shipping_method
  }

  const updateShippingMethod = async (id: number | string, payload: ShippingMethodPayload) => {
    const response = await apiFetch<{ shipping_method: ShippingMethod }>(`/admin/shipping-methods/${id}`, {
      method: 'PUT',
      body: payload,
    })

    return response.shipping_method
  }

  const deleteShippingMethod = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/shipping-methods/${id}`, {
      method: 'DELETE',
    })
  }

  const listBlogs = async () => {
    const response = await apiFetch<{ blogs: Blog[] }>('/admin/blogs')
    return response.blogs
  }

  const createBlog = async (payload: FormData) => {
    const response = await apiFetch<{ blog: Blog }>('/admin/blogs', {
      method: 'POST',
      body: payload,
    })

    return response.blog
  }

  const getBlog = async (id: number | string) => {
    const response = await apiFetch<{ blog: Blog }>(`/admin/blogs/${id}`)
    return response.blog
  }

  const updateBlog = async (id: number | string, payload: FormData) => {
    const response = await apiFetch<{ blog: Blog }>(`/admin/blogs/${id}`, {
      method: 'POST',
      body: payload,
    })

    return response.blog
  }

  const deleteBlog = async (id: number | string) => {
    return apiFetch<{ message: string }>(`/admin/blogs/${id}`, {
      method: 'DELETE',
    })
  }

  const listOrders = async () => {
    const response = await apiFetch<{ orders: AdminOrder[]; statuses: AdminOrderStatus[] }>('/admin/orders')
    return response
  }

  const getOrder = async (id: number | string) => {
    const response = await apiFetch<{ order: AdminOrder; statuses: AdminOrderStatus[] }>(`/admin/orders/${id}`)
    return response
  }

  const updateOrderStatus = async (id: number | string, status: AdminOrderStatus) => {
    const response = await apiFetch<{ message: string; order: AdminOrder }>(`/admin/orders/${id}/status`, {
      method: 'PUT',
      body: { status },
    })

    return response
  }

  return {
    listUsers,
    createUser,
    getUser,
    updateUser,
    deleteUser,
    listRoles,
    createRole,
    getRole,
    updateRole,
    syncRolePermissions,
    listPermissions,
    createPermission,
    getPermission,
    updatePermission,
    listProductCategories,
    createProductCategory,
    getProductCategory,
    updateProductCategory,
    deleteProductCategory,
    listProductColours,
    createProductColour,
    getProductColour,
    updateProductColour,
    deleteProductColour,
    listProductSizes,
    createProductSize,
    getProductSize,
    updateProductSize,
    deleteProductSize,
    listProductWeights,
    createProductWeight,
    getProductWeight,
    updateProductWeight,
    deleteProductWeight,
    listProducts,
    createProduct,
    getProduct,
    updateProduct,
    deleteProduct,
    listShippingMethods,
    createShippingMethod,
    getShippingMethod,
    updateShippingMethod,
    deleteShippingMethod,
    listBlogs,
    createBlog,
    getBlog,
    updateBlog,
    deleteBlog,
    listOrders,
    getOrder,
    updateOrderStatus,
  }
}
