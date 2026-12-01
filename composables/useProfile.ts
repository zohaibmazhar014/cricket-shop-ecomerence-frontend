export type ProfileOrderItem = {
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

export type ProfileOrder = {
  id: number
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
  subtotal: string
  shipping_total: string
  total: string
  status: string
  created_at: string
  items: ProfileOrderItem[]
}

type ProfileSettingsPayload = {
  name: string
  current_password?: string
  password?: string
  password_confirmation?: string
}

export const useProfile = () => {
  const { apiFetch, user } = useAuth()

  const listOrders = async () => {
    const response = await apiFetch<{ orders: ProfileOrder[] }>('/profile/orders')
    return response.orders
  }

  const getOrder = async (id: number | string) => {
    const response = await apiFetch<{ order: ProfileOrder }>(`/profile/orders/${id}`)
    return response.order
  }

  const updateSettings = async (payload: ProfileSettingsPayload) => {
    const response = await apiFetch<{ message: string; user: typeof user.value }>('/profile/settings', {
      method: 'PUT',
      body: payload,
    })

    user.value = response.user

    return response
  }

  return {
    listOrders,
    getOrder,
    updateSettings,
  }
}
