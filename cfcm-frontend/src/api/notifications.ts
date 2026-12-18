import { api } from './client'
import type { ApiNotification } from '@/types'

export const listNotifications = () => api.get<ApiNotification[]>('/notifications').then((r) => r.data)
export const markNotificationRead = (id: string) => api.patch(`/notifications/${id}/read`).then((r) => r.data)
export const markAllNotificationsRead = () => api.patch('/notifications/read-all').then((r) => r.data)