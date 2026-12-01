<script setup lang="ts">
const { cartOpen, closeCart, count, items, removeItem, subtotal, updateQuantity } = useCart()

const onQuantityInput = (event: Event, index: number) => {
  updateQuantity(index, Number((event.target as HTMLInputElement).value))
}
</script>

<template>
  <Teleport to="body">
    <div v-if="cartOpen" class="cart-drawer">
      <button class="cart-drawer__backdrop" type="button" @click="closeCart" />

      <aside class="cart-drawer__panel">
        <div class="cart-drawer__header">
          <div>
            <span>Your Cart</span>
            <h2>{{ count }} item{{ count === 1 ? '' : 's' }}</h2>
          </div>
          <button type="button" @click="closeCart">Close</button>
        </div>

        <div v-if="!items.length" class="cart-drawer__empty">
          <p>Your cart is empty.</p>
          <NuxtLink to="/shop" @click="closeCart">Shop Products</NuxtLink>
        </div>

        <div v-else class="cart-drawer__items">
          <article v-for="(item, index) in items" :key="`${item.product_id}-${item.colour}-${item.size}-${item.weight}`" class="cart-item">
            <img :src="item.image" :alt="item.title">
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.sku }}</p>
              <small v-if="item.colour">Colour: {{ item.colour }}</small>
              <small v-if="item.size">Size: {{ item.size }}</small>
              <small v-if="item.weight">Weight: {{ item.weight }}</small>
              <strong>Rs. {{ item.price.toLocaleString() }}</strong>
              <div class="cart-item__actions">
                <input :value="item.quantity" type="number" min="1" @input="onQuantityInput($event, index)">
                <button type="button" @click="removeItem(index)">Remove</button>
              </div>
            </div>
          </article>
        </div>

        <div v-if="items.length" class="cart-drawer__footer">
          <div>
            <span>Subtotal</span>
            <strong>Rs. {{ subtotal.toLocaleString() }}</strong>
          </div>
          <NuxtLink to="/checkout" class="button button--primary" @click="closeCart">Checkout</NuxtLink>
        </div>
      </aside>
    </div>
  </Teleport>
</template>
