<script setup lang="ts">
const { logout, user } = useAuth()
</script>

<template>
  <div class="admin-layout">
    <aside class="admin-layout__sidebar">
      <NuxtLink to="/admin" class="admin-layout__brand">
        <span class="admin-layout__brand-mark">CS</span>
        <span>CricketAdmin</span>
      </NuxtLink>


      <span class="admin-layout__section-label">Dashboard</span>
      <nav class="admin-layout__nav">
        <NuxtLink to="/admin">Dashboard</NuxtLink>
      </nav>
      <span class="admin-layout__section-label">Products</span>
      <nav class="admin-layout__nav">
        <NuxtLink to="/admin/products">Products</NuxtLink>
        <NuxtLink to="/admin/product-categories">Categories</NuxtLink>
        <NuxtLink to="/admin/product-colours">Colours</NuxtLink>
        <NuxtLink to="/admin/product-sizes">Sizes</NuxtLink>
        <NuxtLink to="/admin/product-weights">Weights</NuxtLink>
      </nav>
      <span class="admin-layout__section-label">Orders</span>
      <nav class="admin-layout__nav">
        <NuxtLink to="/admin/orders">Orders</NuxtLink>
        <NuxtLink to="/admin/shipping-methods">Shipping</NuxtLink>
      </nav>
      <span class="admin-layout__section-label">Content</span>
      <nav class="admin-layout__nav">
        <NuxtLink to="/admin/blogs">Blogs</NuxtLink>
      </nav>
      <span class="admin-layout__section-label">Settings</span>
      <nav class="admin-layout__nav">
        <NuxtLink to="/admin/users">Users</NuxtLink>
        <NuxtLink to="/admin/roles">Roles</NuxtLink>
        <NuxtLink to="/admin/permissions">Permissions</NuxtLink>
      </nav>

      <span class="admin-layout__section-label">Support</span>
      <nav class="admin-layout__nav">
        <NuxtLink to="/">View Store</NuxtLink>
        <button type="button" @click="logout">Logout</button>
      </nav>
    </aside>

    <div class="admin-layout__content">
      <header class="admin-topbar">
        <div class="admin-topbar-search">
            
        </div>
        <div class="admin-topbar-actions">
          <div class="admin-topbar-profile">
            <span>{{ user?.name?.charAt(0) || 'A' }}</span>
            <strong>{{ user?.name || 'Admin' }}</strong>
          </div>
        </div>
      </header>

      <main class="admin-layout__main">
        <slot />
      </main>
    </div>
  </div>
</template>