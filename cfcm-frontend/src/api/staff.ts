import { api } from './client'
import type { IssuePriority, IssueStatus } from '@/types'

export interface StaffTask {
  id: string
  title: string
  description: string
  category: string
  priority: IssuePriority
  status: IssueStatus
  imageUrls: string[]
  updatedAt: string
  classroom: { name: string; floor: number; building: { name: string } }
  reportedBy: { name: string }
}

const origin = String(import.meta.env.VITE_API_URL ?? '').replace(/\/api\/v1\/?$/, '')
export const imgUrl = (u: string) => (u.startsWith('http') ? u : origin + (u.startsWith('/') ? u : '/' + u))

export const staffTasks = (history = false) =>
  api.get<StaffTask[]>('/staff/tasks', { params: history ? { history: true } : {} }).then((r) => r.data)

export const updateTask = (id: string, status: 'IN_PROGRESS' | 'RESOLVED') =>
  api.patch(`/staff/tasks/${id}/status`, { status }).then((r) => r.data)