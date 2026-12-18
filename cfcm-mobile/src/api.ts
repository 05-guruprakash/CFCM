/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios'
import * as SecureStore from 'expo-secure-store'
import type { ApiBooking, ApiClassroom, TodayTimetable } from './types'

export const BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '')
export const api = axios.create({ baseURL: BASE, timeout: 20000 })

let token: string | null = null
let onUnauthorized: () => void = () => {}
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn }
export const loadToken = async () => (token = await SecureStore.getItemAsync('token'))
export const setToken = async (t: string | null) => {
  token = t
  if (t) await SecureStore.setItemAsync('token', t)
  else await SecureStore.deleteItemAsync('token')
}

api.interceptors.request.use((c) => { if (token) c.headers.Authorization = `Bearer ${token}`; return c })
api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && token) onUnauthorized()
  return Promise.reject(e)
})

export const errMsg = (e: any): string => {
  const m = e?.response?.data?.message
  return Array.isArray(m) ? m.join(', ') : m ?? e?.message ?? 'Something went wrong'
}
const list = <T,>(d: any): T[] => (Array.isArray(d) ? d : (Object.values(d ?? {}).find(Array.isArray) as T[]) ?? [])

export function nowWindow() {
  const t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
  const [h, m] = t.split(':').map(Number)
  const end = h * 60 + m + 50
  const endTime = end >= 1440 ? '23:59' : `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
  return { startTime: t, endTime }
}

// auth
export const login = async (email: string, password: string) => {
  const d = (await api.post('/auth/login', { email, password })).data
  return d.accessToken ?? d.access_token ?? d.token
}
export const register = (body: any) => api.post('/auth/register', body).then((r) => r.data)
export const classGroups = () => api.get('/auth/class-groups').then((r) => list<{ id: string; name: string }>(r.data))
export const me = async () => { const d = (await api.get('/auth/me')).data; return d.user ?? d }

// rooms
export const allClassrooms = () => api.get('/classrooms').then((r) => list<ApiClassroom>(r.data))
export const availableClassrooms = (params: { startTime: string; endTime: string; minCapacity?: number; buildingId?: string }) =>
  api.get('/classrooms/available', { params }).then((r) => list<ApiClassroom>(r.data))
export const listBuildings = () => api.get('/buildings').then((r) => list<{ id: string; name: string; code: string }>(r.data))

// bookings / timetable
export const timetableToday = () => api.get<TodayTimetable>('/timetable/today').then((r) => r.data)
export const facultyToday = () => api.get('/faculty/today').then((r) => r.data)
export const createBooking = (b: { timetableEntryId: string; classroomId: string }) => api.post('/bookings', b).then((r) => r.data)
export const myBookings = () => api.get('/bookings/mine').then((r) => list<ApiBooking>(r.data))
export const cancelBooking = (id: string) => api.delete(`/bookings/${id}`).then((r) => r.data)

// maintenance
export const myIssues = () => api.get('/maintenance/mine').then((r) => list<any>(r.data))
export async function reportIssue(v: {
  classroomId: string; title: string; description: string; category: string; priority: string
  images: { uri: string; fileName?: string | null; mimeType?: string | null }[]
}) {
  const fd = new FormData()
  ;(['classroomId', 'title', 'description', 'category', 'priority'] as const).forEach((k) => fd.append(k, v[k]))
  v.images.forEach((im, i) => fd.append('images', { uri: im.uri, name: im.fileName ?? `photo${i}.jpg`, type: im.mimeType ?? 'image/jpeg' } as any))
  const r = await fetch(`${BASE}/maintenance`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd })
  const text = await r.text()
  if (!r.ok) {
    let msg = text
    try { const j = JSON.parse(text); msg = Array.isArray(j.message) ? j.message.join(', ') : j.message ?? text } catch {}
    throw new Error(msg || 'Upload failed')
  }
  return text ? JSON.parse(text) : {}
}

// notifications
export const notifications = () => api.get('/notifications').then((r) => list<any>(r.data))
export const markRead = (id: string) => api.patch(`/notifications/${id}/read`).then((r) => r.data)
export const markAllRead = () => api.patch('/notifications/read-all').then((r) => r.data)

// staff / admin
export const staffTasks = (history: boolean) => api.get('/staff/tasks', { params: history ? { history: true } : {} }).then((r) => list<any>(r.data))
export const setTaskStatus = (id: string, status: 'IN_PROGRESS' | 'RESOLVED') => api.patch(`/staff/tasks/${id}/status`, { status }).then((r) => r.data)
export const adminOverview = () => api.get('/admin/overview').then((r) => r.data)
