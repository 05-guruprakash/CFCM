import { api } from './client'
import type { User } from '@/types'

export const loginApi = (email: string, password: string) =>
  api.post<{ accessToken: string; user: User }>('/auth/login', { email, password }).then((r) => r.data)

export const meApi = () => api.get<User>('/auth/me').then((r) => r.data)