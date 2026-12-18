import { api } from './client'
import type { FacultyToday, TodayTimetable } from '@/types'

export const timetableToday = () => api.get<TodayTimetable>('/timetable/today').then((r) => r.data)
export const facultyToday = () => api.get<FacultyToday>('/faculty/today').then((r) => r.data)