<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

const { logout, user } = useAuth()
</script>

<template>
  <section class="profile-page">
    <span class="profile-page__eyebrow">My account</span>
    <h1>Welcome, {{ user?.name }}</h1>
    <p>Manage your account details and review every order you have placed with Cricket Store.</p>

    <div class="profile-page__details">
      <div>
        <strong>Email</strong>
        <span>{{ user?.email }}</span>
      </div>
      <div>
        <strong>Role</strong>
        <span>{{ user?.role }}</span>
      </div>
    </div>

    <div class="profile-page__actions">
      <NuxtLink to="/profile/orders" class="button button--primary">Order History</NuxtLink>
      <NuxtLink to="/profile/settings" class="button button--secondary">Account Settings</NuxtLink>
    </div>

    <button type="button" class="btn btn-md btn-primary" @click="logout">Logout</button>
  </section>
</template>
