<script setup lang="ts">
import type { Blog } from '~/composables/useAdminResources'

const { getErrorMessage } = useAuth()
const { listBlogs } = useShop()

const blogs = ref<Blog[]>([])
const loading = ref(true)
const error = ref('')
const fallbackPosts = [
  {
    title: 'How to Choose the Right Cricket Bat',
    text: 'Learn what weight, profile, and pickup style works best for your game.',
    category: 'Buying Guide',
    readTime: '4 min read',
  },
  {
    title: 'Essential Gear for New Cricket Players',
    text: 'A simple checklist for beginners buying their first cricket kit.',
    category: 'Beginner Tips',
    readTime: '3 min read',
  },
  {
    title: 'Training Drills to Improve Batting Power',
    text: 'Practice ideas to build timing, balance, and clean ball striking.',
    category: 'Training',
    readTime: '5 min read',
  },
]

const featuredBlog = computed(() => blogs.value.find((blog) => blog.featured) || blogs.value[0] || null)
const displayPosts = computed(() => blogs.value.filter((blog) => blog.id !== featuredBlog.value?.id).slice(0, 3))
const fallbackFeatured = {
  title: 'Keep your cricket gear match-ready all season',
  excerpt: 'Small care habits protect your bat, gloves, pads, and shoes so they perform better for longer.',
  category: 'Featured Tip',
}
const plainText = (value: string | null) => value ? value.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() : ''
const blogText = (blog: Blog) => blog.excerpt || plainText(blog.description) || 'Read the latest cricket tips from our store.'
const coverStyle = (url?: string | null) => url ? { '--blog-cover-image': `url("${url}")` } : {}
const loadBlogs = async () => {
  loading.value = true
  error.value = ''

  try {
    blogs.value = await listBlogs()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

onMounted(loadBlogs)
</script>

<template>
  <section id="blogs" class="section blog-section">
    <div class="container">
      <div class="section-heading blog-section__heading">
        <h2>
          <span>Cricket Tips</span>
          <strong>& Blog</strong>
        </h2>
      </div>

      <p v-if="loading" class="shop-products__empty">Loading cricket tips...</p>
      <div v-else-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

      <div v-else class="blog-section__layout">
        <article class="blog-feature-card" :style="coverStyle(featuredBlog?.cover_image_url)">
          <span>{{ featuredBlog?.category || fallbackFeatured.category }}</span>
          <h3>{{ featuredBlog?.title || fallbackFeatured.title }}</h3>
          <p>{{ featuredBlog ? blogText(featuredBlog) : fallbackFeatured.excerpt }}</p>
          <a href="#blogs">Read Latest Tips</a>
        </article>

        <div class="blog-section__grid">
          <article v-for="post in displayPosts.length ? displayPosts : fallbackPosts" :key="post.title" class="blog-card" :style="'cover_image_url' in post ? coverStyle(post.cover_image_url) : {}">
            <span>{{ post.category || 'Cricket Tips' }}</span>
            <h3>{{ post.title }}</h3>
            <p>{{ 'excerpt' in post ? blogText(post) : post.text }}</p>
            <div>
              <small>{{ 'read_time' in post ? (post.read_time || '3 min read') : post.readTime }}</small>
              <a href="#blogs">Read More</a>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
