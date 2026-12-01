export type CartItem = {
  product_id: number
  title: string
  sku: string
  price: number
  image: string
  quantity: number
  colour?: string
  size?: string
  weight?: string
}

export const useCart = () => {
  const cartOpen = useState('cart.open', () => false)
  const items = useCookie<CartItem[]>('cricket_cart', {
    default: () => [],
    sameSite: 'lax',
  })

  const openCart = () => {
    cartOpen.value = true
  }

  const closeCart = () => {
    cartOpen.value = false
  }

  const addItem = (item: CartItem) => {
    const match = items.value.find((cartItem) => cartItem.product_id === item.product_id && cartItem.colour === item.colour && cartItem.size === item.size && cartItem.weight === item.weight)

    if (match) {
      match.quantity += item.quantity
    } else {
      items.value = [...items.value, item]
    }

    openCart()
  }

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity < 1) {
      removeItem(index)
      return
    }

    items.value[index].quantity = quantity
    items.value = [...items.value]
  }

  const removeItem = (index: number) => {
    items.value = items.value.filter((_, itemIndex) => itemIndex !== index)
  }

  const clearCart = () => {
    items.value = []
  }

  return {
    cartOpen,
    items,
    count: computed(() => items.value.reduce((total, item) => total + item.quantity, 0)),
    subtotal: computed(() => items.value.reduce((total, item) => total + item.price * item.quantity, 0)),
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  }
}
