<script setup lang="ts">
import type { Role } from '~/composables/useAdminResources'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { listRoles } = useAdminResources()
const { getErrorMessage } = useAuth()

const roles = ref<Role[]>([])
const error = ref('')
const loading = ref(true)

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    roles.value = await listRoles()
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
        <h1>Roles</h1>
        <p>View roles and manage their permissions from the edit page.</p>
      </div>
      <NuxtLink to="/admin/roles/create" class="btn btn-md btn-primary">Create Role</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <div class="admin-list-card">
      <div class="admin-table-card__header">
        <h2>All roles</h2>
        <button type="button" @click="loadData">Refresh</button>
      </div>

      <p v-if="loading" class="admin-management__empty">Loading roles...</p>
      <p v-else-if="!roles.length" class="admin-management__empty">No roles found.</p>

      <template v-else>
        <article v-for="role in roles" :key="role.id" class="admin-role-card">
          <div>
            <strong>{{ role.name }}</strong>
            <span>{{ role.slug }}</span>
          </div>

          <div class="admin-role-card__permissions">
            <span v-for="permission in role.permissions" :key="permission.id" class="admin-badge">
              {{ permission.slug }}
            </span>
            <span v-if="!role.permissions.length" class="admin-role-card__empty">No permissions</span>
          </div>

          <NuxtLink :to="`/admin/roles/${role.id}/edit`" class="admin-small-button">Edit Role</NuxtLink>
        </article>
      </template>
    </div>
  </section>
</template>
