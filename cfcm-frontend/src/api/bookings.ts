import { api } from './client'
import type { ApiBooking } from '@/types'

export const createBooking = (v: { timetableEntryId: string; classroomId: string }) =>
  api.post<ApiBooking>('/bookings', v).then((r) => r.data)

export const cancelBooking = (id: string) => api.delete(`/bookings/${id}`).then((r) => r.data)