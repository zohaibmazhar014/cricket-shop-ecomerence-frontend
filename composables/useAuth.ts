type AuthUser = {
  id: number
  name: string
  email: string
  role: string
}

type AuthResponse = {
  token: string
  token_type: string
  user: AuthUser
}

type MessageResponse = {
  message: string
}

type LoginPayload = {
  email: string
  password: string
}

type RegisterPayload = LoginPayload & {
  name: string
  password_confirmation: string
}

type ResetPasswordPayload = {
  email: string
  token: string
  password: string
  password_confirmation: string
}

type ApiError = {
  data?: {
    message?: string
    errors?: Record<string, string[]>
  }
}

type ApiFetchOptions = {
  method?: string
  body?: unknown
  headers?: HeadersInit
}

export const useAuth = () => {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('cricket_auth_token', {
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
  })
  const user = useState<AuthUser | null>('auth.user', () => null)
  const initialized = useState('auth.initialized', () => false)

  const apiFetch = <T>(path: string, options: ApiFetchOptions = {}) => {
    const headers = new Headers(options.headers)
    headers.set('Accept', 'application/json')

    if (token.value) {
      headers.set('Authorization', `Bearer ${token.value}`)
    }

    return $fetch<T>(path, {
      baseURL: String(config.public.apiBase),
      ...options,
      headers,
    })
  }

  const setSession = (response: AuthResponse) => {
    token.value = response.token
    user.value = response.user
    initialized.value = true
  }

  const clearSession = () => {
    token.value = null
    user.value = null
    initialized.value = true
  }

  const getErrorMessage = (error: unknown) => {
    const apiError = error as ApiError

    if (apiError.data?.errors) {
      return Object.values(apiError.data.errors).flat().join(' ')
    }

    return apiError.data?.message || 'Something went wrong. Please try again.'
  }

  const init = async () => {
    if (initialized.value) {
      return
    }

    if (!token.value) {
      clearSession()
      return
    }

    try {
      const response = await apiFetch<{ user: AuthUser }>('/auth/me')
      user.value = response.user
      initialized.value = true
    } catch {
      clearSession()
    }
  }

  const register = async (payload: RegisterPayload) => {
    const response = await apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: payload,
    })

    setSession(response)
    return response
  }

  const login = async (payload: LoginPayload) => {
    const response = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: payload,
    })

    setSession(response)
    return response
  }

  const adminLogin = async (payload: LoginPayload) => {
    const response = await apiFetch<AuthResponse>('/auth/admin/login', {
      method: 'POST',
      body: payload,
    })

    setSession(response)
    return response
  }

  const forgotPassword = (email: string) => apiFetch<MessageResponse>('/auth/forgot-password', {
    method: 'POST',
    body: { email },
  })

  const resetPassword = (payload: ResetPasswordPayload) => apiFetch<MessageResponse>('/auth/reset-password', {
    method: 'POST',
    body: payload,
  })

  const logout = async () => {
    try {
      if (token.value) {
        await apiFetch<MessageResponse>('/auth/logout', {
          method: 'POST',
        })
      }
    } finally {
      clearSession()
      await navigateTo('/login')
    }
  }

  return {
    user,
    token,
    initialized,
    isLoggedIn: computed(() => Boolean(token.value && user.value)),
    isAdmin: computed(() => user.value?.role === 'admin'),
    apiFetch,
    getErrorMessage,
    init,
    register,
    login,
    adminLogin,
    forgotPassword,
    resetPassword,
    logout,
  }
}
