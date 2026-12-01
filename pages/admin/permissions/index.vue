<script setup lang="ts">
import type { Permission } from '~/composables/useAdminResources'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { listPermissions } = useAdminResources()
const { getErrorMessage } = useAuth()

const permissions = ref<Permission[]>([])
const error = ref('')
const loading = ref(true)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    permissions.value = await listPermissions()
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Access control</span>
        <h1>Permissions</h1>
        <p>View permission keys that can be assigned to admin roles.</p>
      </div>
      <NuxtLink to="/admin/permissions/create" class="btn btn-md btn-primary">Create Permission</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <div class="admin-table-card">
      <div class="admin-table-card__header">
        <h2>All permissions</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>

      <p v-if="loading" class="admin-management__empty">Loading permissions...</p>
      <p v-else-if="!permissions.length" class="admin-management__empty">No permissions found.</p>

      <table v-else class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="permission in permissions" :key="permission.id">
            <td>{{ permission.name }}</td>
            <td><span class="admin-badge">{{ permission.slug }}</span></td>
            <td>{{ new Date(permission.created_at).toLocaleDateString() }}</td>
            <td>
              <div class="admin-table__actions">
                <NuxtLink :to="`/admin/permissions/${permission.id}/edit`">Edit</NuxtLink>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
