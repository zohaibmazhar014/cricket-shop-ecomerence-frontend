<script setup lang="ts">
import type { Blog } from '~/composables/useAdminResources'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { deleteBlog, listBlogs } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $swal, $toast } = useNuxtApp()

const blogs = ref<Blog[]>([])
const error = ref('')
const message = ref('')
const loading = ref(true)
const deletingId = ref<number | null>(null)

const loadData = async () => {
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

const destroyBlog = async (blog: Blog) => {
  const confirmation = await $swal.fire({
    title: 'Delete blog?',
    text: `Are you sure you want to delete ${blog.title}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#64748b',
  })

  if (!confirmation.isConfirmed) {
    return
  }

  deletingId.value = blog.id
  error.value = ''
  message.value = ''

  try {
    const response = await deleteBlog(blog.id)
    blogs.value = blogs.value.filter((item) => item.id !== blog.id)
    message.value = response.message
    await $toast.success(response.message)
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    deletingId.value = null
  }
}

onMounted(loadData)
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Content</span>
        <h1>Blogs</h1>
        <p>Create and manage cricket tips and blog posts.</p>
      </div>
      <NuxtLink to="/admin/blogs/create" class="btn btn-md btn-primary">Create Blog</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All blogs</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>

      <p v-if="loading" class="admin-management__empty">Loading blogs...</p>
      <p v-else-if="!blogs.length" class="admin-management__empty">No blogs found.</p>

      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Title</th>
            <th>Category</th>
            <th>Featured</th>
            <th>Status</th>
            <th>Published</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="blog in blogs" :key="blog.id">
            <td>
              <img v-if="blog.cover_image_url" class="admin-category-thumb" :src="blog.cover_image_url" :alt="blog.title">
              <span v-else class="admin-badge">No image</span>
            </td>
            <td>{{ blog.title }}</td>
            <td>{{ blog.category || 'General' }}</td>
            <td>{{ blog.featured ? 'Yes' : 'No' }}</td>
            <td>{{ blog.status }}</td>
            <td>{{ blog.published_at || '-' }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/blogs/${blog.id}/edit`">Edit</NuxtLink>
                <button type="button" :disabled="deletingId === blog.id" @click="destroyBlog(blog)">
                  {{ deletingId === blog.id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
