import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { store } from '@/infrastructure/store'
import { logout, setAccessToken } from '@/infrastructure/store/slices/authSlice'
import { showUpgradeModal } from '@/infrastructure/store/slices/uiSlice'

export const BASE_URL = 'https://botapi.ohmaihealth.cloud/api/v1'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
})

let refreshPromise: Promise<string> | null = null

apiClient.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, {
    params: config.params,
    data: config.data,
    token: token ?? 'none',
  })
  return config
})

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

function handleLogout() {
  store.dispatch(logout())
  localStorage.removeItem('refreshToken')
  window.location.href = '/login'
}

apiClient.interceptors.response.use(
  (res) => {
    console.log(`[API] ${res.status} ${res.config.method?.toUpperCase()} ${res.config.url}`, res.data)
    return res
  },
  async (error: AxiosError) => {
    console.error(`[API] ERROR ${error.response?.status ?? 'NETWORK'} ${error.config?.method?.toUpperCase()} ${error.config?.url}`, error.response?.data)

    if (error.response?.status === 402) {
      const message = (error.response.data as any)?.error ?? 'This feature requires a plan upgrade.'
      store.dispatch(showUpgradeModal(message))
      return Promise.reject(error)
    }

    const original = error.config as RetryableConfig | undefined

    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true

      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        handleLogout()
        return Promise.reject(error)
      }

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post<{ accessToken: string }>(`${BASE_URL}/auth/refresh`, { refreshToken })
            .then((r) => r.data.accessToken)
            .finally(() => { refreshPromise = null })
        }

        const newToken = await refreshPromise
        store.dispatch(setAccessToken(newToken))
        original.headers.set('Authorization', `Bearer ${newToken}`)
        return apiClient(original)
      } catch {
        handleLogout()
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)
