<script setup lang="ts">
import type { Role } from '~/composables/useAdminResources'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const route = useRoute()
const { getUser, listRoles, updateUser } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const roles = ref<Role[]>([])
const error = ref('')
const pending = ref(false)
const loading = ref(true)
const form = reactive({
  name: '',
  email: '',
  role: '',
  password: '',
  password_confirmation: '',
})

const userId = computed(() => String(route.params.id))

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const [user, rolesResponse] = await Promise.all([
      getUser(userId.value),
      listRoles(),
    ])
    roles.value = rolesResponse
    form.name = user.name
    form.email = user.email
    form.role = user.role
  } catch (exception) {
    error.value = getErrorMessage(exception)
  } finally {
    loading.value = false
  }
}

const submit = async () => {
  pending.value = true
  error.value = ''

  const payload = {
    name: form.name,
    email: form.email,
    role: form.role,
    password: form.password || undefined,
    password_confirmation: form.password_confirmation || undefined,
  }

  try {
    await updateUser(userId.value, payload)
    await $toast.success('User updated successfully')
    await navigateTo('/admin/users')
  } catch (exception) {
    const errorMessage = getErrorMessage(exception)
    error.value = errorMessage
    await $toast.error(errorMessage)
  } finally {
    pending.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <section class="admin-page admin-management">
    <div class="admin-management__header">
      <div>
        <span class="admin-page__eyebrow">User management</span>
        <h1>Edit User</h1>
        <p>Update account details, role, or password.</p>
      </div>
      <NuxtLink to="/admin/users" class="btn btn-md btn-primary">Back to Users</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading user...</p>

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
          <label class="form-label">New password</label>
          <input v-model="form.password" class="form-control" type="password" placeholder="Leave empty to keep current password">
        </div>

        <div class="form-group">
          <label class="form-label">Confirm new password</label>
          <input v-model="form.password_confirmation" class="form-control" type="password" placeholder="Leave empty to keep current password">
        </div>

        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
          {{ pending ? 'Saving...' : 'Save Changes' }}
        </button>
      </template>
    </form>
  </section>
</template>
