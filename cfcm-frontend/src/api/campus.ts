import { api } from './client'
import type { ApiClassroom } from '@/types'

export const allClassrooms = () => api.get<ApiClassroom[]>('/classrooms').then((r) => r.data)