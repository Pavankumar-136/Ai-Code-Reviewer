import axios, { type InternalAxiosRequestConfig } from 'axios'

const baseURL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'
export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30000,
})
let accessToken: string | null = null
let refreshPromise: Promise<string | null> | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as
      (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    const url = String(original?.url || '')
    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh')
    ) {
      return Promise.reject(error)
    }
    original._retry = true
    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${baseURL}/auth/refresh`,
            {},
            { withCredentials: true, timeout: 15000 }
          )
          .then((response) => {
            const token = response.data?.accessToken as string | undefined
            setAccessToken(token || null)
            return token || null
          })
          .catch(() => {
            setAccessToken(null)
            return null
          })
          .finally(() => {
            refreshPromise = null
          })
      }
      const token = await refreshPromise
      if (!token) {
        window.dispatchEvent(new CustomEvent('auth:expired'))
        return Promise.reject(error)
      }
      original.headers.Authorization = `Bearer ${token}`
      return api(original)
    } catch (refreshError) {
      window.dispatchEvent(new CustomEvent('auth:expired'))
      return Promise.reject(refreshError)
    }
  }
)

export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
    if (error.code === 'ECONNABORTED')
      return 'The request timed out. Please try again.'
    if (!error.response)
      return 'Cannot reach the server. Check that the backend is running.'
  }
  return fallback
}
