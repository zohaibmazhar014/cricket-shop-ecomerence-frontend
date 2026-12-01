<script setup lang="ts">
import AppFooter from '~/components/layout/AppFooter.vue'
import AppHeader from '~/components/layout/AppHeader.vue'
import CartDrawer from '~/components/layout/CartDrawer.vue'
</script>

<template>
  <div class="site-shell">
    <AppHeader />
    <main>
      <slot />
    </main>
    <AppFooter />
    <CartDrawer />
  </div>
</template>