<script setup lang="ts">
import type { Role } from '~/composables/useAdminResources'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { createUser, listRoles } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const roles = ref<Role[]>([])
const error = ref('')
const pending = ref(false)
const loading = ref(true)
const form = reactive({
  name: '',
  email: '',
  role: 'user',
  password: '',
  password_confirmation: '',
})

const loadRoles = async () => {
  loading.value = true
  error.value = ''

  try {
    roles.value = await listRoles()
    form.role = roles.value.find((role) => role.slug === 'user')?.slug || roles.value[0]?.slug || 'user'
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
    await createUser(form)
    await $toast.success('User created successfully')
    await navigateTo('/admin/users')
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    pending.value = false
  }
}

onMounted(loadRoles)
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">User management</span>
        <h1>Create User</h1>
        <p>Add a new customer or admin account.</p>
      </div>
      <NuxtLink to="/admin/users" class="btn btn-md btn-primary">Back to Users</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading roles...</p>

      <template v-else>
        <div class="form-group">
          <label class="form-label">Name</label>
          <input v-model="form.name" class="form-control" type="text" required>
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input v-model="form.email" class="form-control" type="email" required>
        </div>

        <div class="form-group">
          <label class="form-label">Role</label>
          <select v-model="form.role" class="form-control" required>
            <option v-for="role in roles" :key="role.id" :value="role.slug">
              {{ role.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <input v-model="form.password" class="form-control" type="password" required>
        </div>

        <div class="form-group">
          <label class="form-label">Confirm password</label>
          <input v-model="form.password_confirmation" class="form-control" type="password" required>
        </div>

        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
          {{ pending ? 'Creating...' : 'Create User' }}
        </button>
      </template>
    </form>
  </section>
</template>
