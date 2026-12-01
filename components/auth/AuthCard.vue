<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  text: string
}>()
</script>

<template>
  <section class="auth-card">
    <div class="auth-card__header">
      <span>{{ eyebrow }}</span>
      <h1>{{ title }}</h1>
      <p>{{ text }}</p>
    </div>

    <slot />
  </section>
</template>
