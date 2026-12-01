<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { createBlog } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const coverImage = ref<File | null>(null)
const form = reactive({
  title: '',
  slug: '',
  category: '',
  excerpt: '',
  description: '',
  read_time: '',
  featured: false,
  status: 'draft',
  published_at: '',
})

const onCoverImageChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  coverImage.value = target.files?.[0] || null
}

const buildPayload = () => {
  const payload = new FormData()

  Object.entries(form).forEach(([key, value]) => {
    payload.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value ?? ''))
  })

  if (coverImage.value) {
    payload.append('cover_image', coverImage.value)
  }

  return payload
}

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await createBlog(buildPayload())
    await $toast.success('Blog created successfully')
    await navigateTo('/admin/blogs')
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Content</span>
        <h1>Create Blog</h1>
        <p>Add a cricket tips and blog article.</p>
      </div>
      <NuxtLink to="/admin/blogs" class="btn btn-md btn-primary">Back to Blogs</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <div class="form-group">
        <label class="form-label">Title</label>
        <input v-model="form.title" class="form-control" type="text" required>
      </div>
      <div class="form-group">
        <label class="form-label">Slug</label>
        <input v-model="form.slug" class="form-control" type="text" placeholder="Auto generated if empty">
      </div>
      <div class="form-group">
        <label class="form-label">Category</label>
        <input v-model="form.category" class="form-control" type="text" placeholder="Buying Guide">
      </div>
      <div class="form-group">
        <label class="form-label">Excerpt</label>
        <textarea v-model="form.excerpt" class="form-control form-textarea" rows="3" />
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <ClientOnly>
          <AdminRichTextEditor v-model="form.description" />
        </ClientOnly>
      </div>
      <div class="form-group">
        <label class="form-label">Read Time</label>
        <input v-model="form.read_time" class="form-control" type="text" placeholder="4 min read">
      </div>
      <div class="form-group">
        <label class="form-label">Cover Image</label>
        <input class="form-control" type="file" accept="image/*" @change="onCoverImageChange">
      </div>
      <label class="admin-switch">
        <input v-model="form.featured" type="checkbox">
        <span>Featured blog</span>
      </label>
      <div class="form-group">
        <label class="form-label">Status</label>
        <select v-model="form.status" class="form-control">
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Published At</label>
        <input v-model="form.published_at" class="form-control" type="datetime-local">
      </div>
      <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
        {{ pending ? 'Creating...' : 'Create Blog' }}
      </button>
    </form>
  </section>
</template>
