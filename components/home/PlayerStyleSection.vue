<script setup lang="ts">
const collections = [
  {
    title: 'Power Hitter Collection',
    text: 'Explosive bats, gloves, and gear built for players who love big shots.',
    label: 'Big Shot Gear',
    query: 'power hitter',
    style: 'power',
  },
  {
    title: 'Professional Player Collection',
    text: 'Premium match-ready equipment for serious players and club cricketers.',
    label: 'Pro Match Kit',
    query: 'professional',
    style: 'pro',
  },
  {
    title: 'Beginner Kit Collection',
    text: 'Easy starter picks for new players getting ready for their first innings.',
    label: 'Starter Ready',
    query: 'beginner',
    style: 'beginner',
  },
  {
    title: 'Academy Training Collection',
    text: 'Training essentials for practice sessions, drills, and academy routines.',
    label: 'Training Picks',
    query: 'academy training',
    style: 'academy',
  },
]
</script>

<template>
  <section class="section player-style-section">
    <div class="container">
      <div class="section-heading player-style-section__heading">
        <h2>
          <span>Shop by</span>
          <strong>Player Style</strong>
        </h2>
      </div>

      <div class="player-style-section__grid">
        <NuxtLink
          v-for="collection in collections"
          :key="collection.title"
          class="player-style-card"
          :class="`player-style-card--${collection.style}`"
          :to="{ path: '/shop', query: { search: collection.query } }"
        >
          <span class="player-style-card__visual" />
          <span class="player-style-card__label">{{ collection.label }}</span>
          <div>
            <h3>{{ collection.title }}</h3>
            <p>{{ collection.text }}</p>
          </div>
          <strong>Shop Collection</strong>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
