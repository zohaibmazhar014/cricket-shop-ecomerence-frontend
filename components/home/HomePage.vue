<script setup lang="ts">
import AboutSection from './AboutSection.vue'
import BlogSection from './BlogSection.vue'
import CategorySection from './CategorySection.vue'
import FeaturedProducts from './FeaturedProducts.vue'
import HeroSlider from './HeroSlider.vue'
import NewArrivals from './NewArrivals.vue'
import PlayerStyleSection from './PlayerStyleSection.vue'
import SaleSection from './SaleSection.vue'
import SocialFeedSection from './SocialFeedSection.vue'
import WhyChooseUs from './WhyChooseUs.vue'
</script>

<template>
  <div class="home-page">
    <HeroSlider />
    <CategorySection />
    <WhyChooseUs />
    <FeaturedProducts />
    <NewArrivals />
    <PlayerStyleSection />
    <BlogSection />
    <SocialFeedSection />
  </div>
</template>
