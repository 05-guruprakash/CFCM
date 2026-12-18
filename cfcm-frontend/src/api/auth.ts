import { api } from './client'
import type { User, Role } from '@/types'

const MOCK = import.meta.env.VITE_MOCK === 'true'

export const loginApi = async (email: string, password: string) => {
  if (MOCK) {
   const role: Role = email.startsWith('admin') ? 'ADMIN' : email.startsWith('staff') ? 'STAFF' : 'REPRESENTATIVE'
    const user: User = { id: '1', name: email.split('@')[0], email, role }
    localStorage.setItem('mockUser', JSON.stringify(user))
    return { accessToken: 'mock-token', user }
  }
  return api.post<{ accessToken: string; user: User }>('/auth/login', { email, password }).then((r) => r.data)
}

export const meApi = async () => {
  if (MOCK) return JSON.parse(localStorage.getItem('mockUser') || 'null') as User
  return api.get<User>('/auth/me').then((r) => r.data)
}