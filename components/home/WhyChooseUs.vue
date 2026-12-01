<script setup lang="ts">
const features = [
  {
    title: 'Premium Quality',
    text: 'Top cricket gear selected for performance, durability, and match-day confidence.',
    icon: 'quality',
  },
  {
    title: 'Fast Delivery',
    text: 'Quick processing and reliable shipping for your cricket essentials.',
    icon: 'delivery',
  },
  {
    title: 'Secure Payments',
    text: 'Protected checkout with simple and trusted payment options.',
    icon: 'payment',
  },
  {
    title: 'Easy Returns',
    text: 'A smooth return process if your order is not the right fit.',
    icon: 'returns',
  },
  {
    title: 'Original Products',
    text: 'Authentic cricket products from trusted brands and suppliers.',
    icon: 'original',
  },
]
</script>

<template>
  <section class="section why-choose-section">
    <div class="container">
      <div class="section-heading why-choose-section__heading">
        <h2>
          <span>Why</span>
          <strong>Choose Us</strong>
        </h2>
      </div>

      <div class="why-choose-section__grid">
        <article v-for="feature in features" :key="feature.title" class="why-choose-card" :class="`why-choose-card--${feature.icon}`">
          <span class="why-choose-card__icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path v-if="feature.icon === 'quality'" d="M12 2.5 14.9 8.4 21.4 9.3 16.7 13.9 17.8 20.4 12 17.3 6.2 20.4 7.3 13.9 2.6 9.3 9.1 8.4 12 2.5Z" />
              <path v-else-if="feature.icon === 'delivery'" d="M3 5h12.5v10.5H14a3 3 0 0 1-6 0H6a3 3 0 0 1-3-3V5Zm13.8 3H20l2 3.1v4.4h-1.3a3 3 0 0 1-6 0h-.9V8Zm-7.3 7.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0Zm6.7 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0Z" />
              <path v-else-if="feature.icon === 'payment'" d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 4h16V7H4v2Zm2 5v2h6v-2H6Z" />
              <path v-else-if="feature.icon === 'returns'" d="M7.3 7.3A6.5 6.5 0 1 1 5.5 12H3l3.7-3.7L10.4 12H7.8a4.2 4.2 0 1 0 1.2-3l-1.7-1.7Z" />
              <path v-else d="M12 2.8 20 6.1v6c0 4.6-3.3 8-8 9.1-4.7-1.1-8-4.5-8-9.1v-6l8-3.3Zm-1 12.1 5.2-5.2-1.4-1.4L11 12.1 9.2 10.3 7.8 11.7 11 14.9Z" />
            </svg>
          </span>
          <div>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.text }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
