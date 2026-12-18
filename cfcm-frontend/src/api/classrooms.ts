import { api } from './client'
import type { ApiClassroom } from '@/types'

export const availableClassrooms = (params: {
  startTime: string
  endTime: string
  minCapacity?: number
  buildingId?: string
}) => api.get<ApiClassroom[]>('/classrooms/available', { params }).then((r) => r.data)