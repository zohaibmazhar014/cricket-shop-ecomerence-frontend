<script setup lang="ts">
import type { Permission } from '~/composables/useAdminResources'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { createRole, listPermissions } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const permissions = ref<Permission[]>([])
const error = ref('')
const pending = ref(false)
const loading = ref(true)
const form = reactive({
  name: '',
  slug: '',
  permissions: [] as number[],
})

const loadPermissions = async () => {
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

const submit = async () => {
  pending.value = true
  error.value = ''

  try {
    await createRole(form)
    await $toast.success('Role created successfully')
    await navigateTo('/admin/roles')
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    pending.value = false
  }
}

onMounted(loadPermissions)
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">Access control</span>
        <h1>Create Role</h1>
        <p>Add a new role and assign permissions.</p>
      </div>
      <NuxtLink to="/admin/roles" class="btn btn-md btn-primary">Back to Roles</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading permissions...</p>

      <template v-else>
        <div class="form-group">
          <label class="form-label">Name</label>
          <input v-model="form.name" class="form-control" type="text" required>
        </div>

        <div class="form-group">
          <label class="form-label">Slug</label>
          <input v-model="form.slug" class="form-control" type="text" placeholder="Auto generated if empty">
        </div>

        <div class="admin-checklist">
          <span class="form-label">Permissions</span>
          <label v-for="permission in permissions" :key="permission.id" class="form-label">
            <input v-model="form.permissions" type="checkbox" :value="permission.id">
            {{ permission.name }}
          </label>
          <p v-if="!permissions.length" class="admin-management__empty">No permissions found.</p>
        </div>

        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
          {{ pending ? 'Creating...' : 'Create Role' }}
        </button>
      </template>
    </form>
  </section>
</template>
