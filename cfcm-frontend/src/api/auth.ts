import { api } from './client'
import type { User } from '@/types'

export interface RegisterInput {
  name: string
  email: string
  password: string
  role: 'STUDENT' | 'REPRESENTATIVE' | 'FACULTY'
  classGroupId?: string
}
export interface ClassGroupOption { id: string; name: string; department: { name: string } }

export const loginApi = (email: string, password: string) =>
  api.post<{ accessToken: string; user: User }>('/auth/login', { email, password }).then((r) => r.data)

export const registerApi = (v: RegisterInput) =>
  api.post<{ accessToken: string; user: User }>('/auth/register', v).then((r) => r.data)

export const classGroupsApi = () =>
  api.get<ClassGroupOption[]>('/auth/class-groups').then((r) => r.data)

export const meApi = () => api.get<User>('/auth/me').then((r) => r.data)