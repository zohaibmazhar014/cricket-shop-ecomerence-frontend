<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const route = useRoute()
const { getPermission, updatePermission } = useAdminResources()
const { getErrorMessage } = useAuth()
const { $toast } = useNuxtApp()

const error = ref('')
const pending = ref(false)
const loading = ref(true)
const form = reactive({
  name: '',
  slug: '',
})

const permissionId = computed(() => String(route.params.id))

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const permission = await getPermission(permissionId.value)
    form.name = permission.name
    form.slug = permission.slug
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
    await updatePermission(permissionId.value, form)
    await $toast.success('Permission updated successfully')
    await navigateTo('/admin/permissions')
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
        <span class="admin-page__eyebrow">Access control</span>
        <h1>Edit Permission</h1>
        <p>Update permission name and slug.</p>
      </div>
      <NuxtLink to="/admin/permissions" class="btn btn-md btn-primary">Back to Permissions</NuxtLink>
    </div>

    <div v-if="error" class="auth-card__alert auth-card__alert--error">{{ error }}</div>

    <form class="admin-form admin-form--wide" @submit.prevent="submit">
      <p v-if="loading" class="admin-management__empty">Loading permission...</p>

      <template v-else>
        <div class="form-group">
          <label class="form-label">Name</label>
          <input v-model="form.name" class="form-control" type="text" required>
        </div>

        <div class="form-group">
          <label class="form-label">Slug</label>
          <input v-model="form.slug" class="form-control" type="text" placeholder="Auto generated if empty">
        </div>

        <button class="btn btn-md btn-primary" type="submit" :disabled="pending">
          {{ pending ? 'Saving...' : 'Save Permission' }}
        </button>
      </template>
    </form>
  </section>
</template>
