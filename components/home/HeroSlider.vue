<script setup lang="ts">
import banner from '~/assets/images/banner.webp';
import banner2 from '~/assets/images/banner.png';
import banner3 from '~/assets/images/banner3.png';
import banner4 from '~/assets/images/banner4.png';
import banner5 from '~/assets/images/banner5.png';
const slides = [
  {
    eyebrow: 'New season collection',
    title: 'Elite cricket gear for every innings',
    text: 'Shop English willow bats, protective kits, gloves, shoes, and match balls selected for serious cricketers.',
    image: banner5,
  },
]

const activeSlide = ref(0)

let sliderTimer: ReturnType<typeof setInterval> | undefined

const setActiveSlide = (index: number) => {
  activeSlide.value = index
}

onMounted(() => {
  sliderTimer = setInterval(() => {
    activeSlide.value = (activeSlide.value + 1) % slides.length
  }, 5000)
})

onBeforeUnmount(() => {
  if (sliderTimer) {
    clearInterval(sliderTimer)
  }
})
</script>

<template>
  <section class="hero-slider">
    <div
      v-for="(slide, index) in slides"
      :key="slide.title"
      class="hero-slider__slide"
      :class="{ 'hero-slider__slide--active': activeSlide === index }"
    >
      <div class="hero-slider__media">
        <img :src="slide.image" :alt="slide.title">
      </div>
    </div>

    <div class="hero-slider__dots">
      <button
        v-for="(slide, index) in slides"
        :key="slide.eyebrow"
        type="button"
        :class="{ 'hero-slider__dot--active': activeSlide === index }"
        @click="setActiveSlide(index)"
      />
    </div>
  </section>
</template>
