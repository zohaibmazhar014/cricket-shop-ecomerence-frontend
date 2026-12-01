<script setup lang="ts">
import type { InstagramPost } from '~/composables/useShop'

const { getErrorMessage } = useAuth()
const { listInstagramFeed } = useShop()

const handle = ref('ngsports04')
const posts = ref<InstagramPost[]>([])
const loading = ref(true)
const error = ref('')

const postImage = (post: InstagramPost) => post.media_type === 'VIDEO' ? post.thumbnail_url || post.media_url : post.media_url

const loadFeed = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await listInstagramFeed()
    handle.value = response.handle || 'ngsports04'
    posts.value = response.posts.slice(0, 6)
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

onMounted(loadFeed)
</script>

<template>
  <section class="section social-feed-section">
    <div class="container">
      <div class="section-heading social-feed-section__heading">
        <h2>
          <span>@</span>
          <strong>{{ handle }}</strong>
        </h2>
      </div>

      <p class="social-feed-section__intro">Show latest cricket products and customer photos.</p>

      <p v-if="loading" class="shop-products__empty">Loading Instagram posts...</p>
      <div v-else-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
      <p v-else-if="!posts.length" class="shop-products__empty">Instagram feed will show here after connecting @{{ handle }}.</p>

      <div v-else class="social-feed-section__grid">
        <a v-for="post in posts" :key="post.id" class="social-feed-card" :href="post.permalink" target="_blank" rel="noopener noreferrer">
          <span class="social-feed-card__visual">
            <img v-if="postImage(post)" :src="postImage(post) || ''" :alt="post.caption">
            <span v-else />
          </span>
          <div class="social-feed-card__content">
            <span>{{ post.media_type || 'Instagram' }}</span>
            <h3>{{ post.caption }}</h3>
            <p>@{{ post.username || handle }}</p>
          </div>
        </a>
      </div>
    </div>
  </section>
</template>
