import { api, setAccessToken } from './http'
import type {
  Dashboard,
  PageResponse,
  Review,
  ReviewListItem,
  User,
} from '../types'

type AuthResult = { accessToken: string; expiresInSeconds: number; user: User }
export const authApi = {
  async login(email: string, password: string) {
    const { data } = await api.post<AuthResult>('/auth/login', {
      email,
      password,
    })
    setAccessToken(data.accessToken)
    return data
  },
  async register(name: string, email: string, password: string) {
    const { data } = await api.post<AuthResult>('/auth/register', {
      name,
      email,
      password,
    })
    setAccessToken(data.accessToken)
    return data
  },
  async refresh() {
    const { data } = await api.post<AuthResult>('/auth/refresh')
    setAccessToken(data.accessToken)
    return data
  },
  async logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      setAccessToken(null)
    }
  },
}
export const userApi = {
  async me() {
    const { data } = await api.get<User>('/users/me')
    return data
  },
  async update(name: string) {
    const { data } = await api.patch<User>('/users/me', { name })
    return data
  },
  async changePassword(currentPassword: string, newPassword: string) {
    await api.post('/users/me/change-password', {
      currentPassword,
      newPassword,
    })
  },
}
export const reviewApi = {
  async dashboard() {
    const { data } = await api.get<Dashboard>('/dashboard')
    return data
  },
  async create(input: {
    title: string
    language: string
    reviewFocus: string
    sourceCode: string
  }) {
    const { data } = await api.post<Review>('/reviews', input)
    return data
  },
  async get(id: string) {
    const { data } = await api.get<Review>(`/reviews/${id}`)
    return data
  },
  async history(page = 0, size = 20, language?: string, status?: string) {
    const { data } = await api.get<PageResponse<ReviewListItem>>('/reviews', {
      params: {
        page,
        size,
        language: language || undefined,
        status: status || undefined,
      },
    })
    return data
  },
  async remove(id: string) {
    await api.delete(`/reviews/${id}`)
  },
}
