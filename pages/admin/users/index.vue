<script setup lang="ts">
import type { AdminUser } from '~/composables/useAdminResources'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { deleteUser, listUsers } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $swal, $toast } = useNuxtApp()

const users = ref<AdminUser[]>([])
const error = ref('')
const message = ref('')
const loading = ref(true)
const deletingId = ref<number | null>(null)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    users.value = await listUsers()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const destroyUser = async (user: AdminUser) => {
  const confirmation = await $swal.fire({
    title: 'Delete user?',
    text: `Are you sure you want to delete ${user.name}?`,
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

  deletingId.value = user.id
  error.value = ''
  message.value = ''

  try {
    const response = await deleteUser(user.id)
    users.value = users.value.filter((userItem) => userItem.id !== user.id)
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
        <span class="admin-page__eyebrow">User management</span>
        <h1>Users</h1>
        <p>View, edit, and delete registered store users.</p>
      </div>
      <NuxtLink to="/admin/users/create" class="btn btn-md btn-primary">Create User</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>
    <div v-if="message" class="auth-card__alert auth-card__alert--success">{{ message }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All users</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>

      <p v-if="loading" class="admin-management__empty">Loading users...</p>
      <p v-else-if="!users.length" class="admin-management__empty">No users found.</p>

      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="userItem in users" :key="userItem.id">
            <td>{{ userItem.name }}</td>
            <td>{{ userItem.email }}</td>
            <td><span class="admin-badge">{{ userItem.role }}</span></td>
            <td>{{ new Date(userItem.created_at).toLocaleDateString() }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/users/${userItem.id}/edit`">Edit</NuxtLink>
                <button type="button" :disabled="deletingId === userItem.id" @click="destroyUser(userItem)">
                  {{ deletingId === userItem.id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
