/* eslint-disable @typescript-eslint/no-explicit-any */
import { toast } from 'sonner'
import { api } from './client'
import type { AppNotification, Booking, Building, Classroom, Issue } from '@/types'
import type { Api, Period, RoomResult } from './contract'

// ---------- helpers ----------
const list = (d: any): any[] => (Array.isArray(d) ? d : (Object.values(d ?? {}).find(Array.isArray) as any[]) ?? [])
const origin = String(import.meta.env.VITE_API_URL ?? '').replace(/\/api\/v1\/?$/, '')
const img = (u: string) => (u.startsWith('http') ? u : origin + (u.startsWith('/') ? u : '/' + u))
const day = (v: unknown) => String(v ?? '').slice(0, 10)
const errMsg = (e: any): string => {
  const m = e?.response?.data?.message
  return Array.isArray(m) ? m.join(', ') : m ?? e?.message ?? 'Something went wrong'
}
const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })

// ---------- normalizers ----------
const toRoom = (c: any, bmap: Record<string, string>): Classroom => ({
  id: c.id,
  name: c.name,
  building: c.building?.name ?? bmap[c.buildingId] ?? '',
  floor: c.floor,
  capacity: c.capacity,
  type: /lab/i.test(c.name) ? 'LAB' : 'CLASSROOM',
  facilities: (c.facilities ?? []).map((f: any) => f.name ?? f),
  blocked: c.status === 'UNDER_MAINTENANCE',
})

const toBooking = (b: any): Booking => ({
  id: b.id,
  room: b.classroom?.name ?? '',
  building: b.classroom?.building?.name ?? '',
  date: b.date,
  period: b.timetableEntry?.periodNumber
    ? `Period ${b.timetableEntry.periodNumber}`
    : b.startAt
      ? `${clock(b.startAt)}–${clock(b.endAt)}`
      : '',
  bookedBy: b.requestedBy?.name ?? b.classGroup?.name ?? '',
  status: b.status,
})

const toIssue = (i: any): Issue => ({
  id: i.id,
  title: i.title,
  description: i.description,
  category: i.category,
  priority: i.priority,
  status: i.status,
  room: i.classroom?.name ?? '',
  building: i.classroom?.building?.name ?? '',
  reporter: i.reportedBy?.name ?? '',
  assignedTo: i.assignedTo?.name ?? null,
  createdAt: day(i.createdAt),
  images: (i.imageUrls ?? []).map(img),
})

const toNote = (n: any): AppNotification => ({
  id: n.id,
  title: n.title,
  body: n.body,
  read: !!n.readAt,
  createdAt: day(n.createdAt),
})

// ---------- fetchers ----------
const rawBuildings = async (): Promise<any[]> => list((await api.get('/buildings')).data)

const classrooms = async (): Promise<Classroom[]> => {
  const [b, r] = await Promise.all([rawBuildings(), api.get('/classrooms')])
  const bmap = Object.fromEntries(b.map((x) => [x.id, x.name]))
  return list(r.data).map((c) => toRoom(c, bmap))
}

const buildings = async (): Promise<Building[]> => {
  const [b, rooms] = await Promise.all([rawBuildings(), classrooms()])
  return b.map((x) => ({
    id: x.id,
    name: x.name,
    floors: Math.max(1, ...rooms.filter((r) => r.building === x.name).map((r) => r.floor)),
  }))
}

const staff = async () =>
  list((await api.get('/admin/staff')).data).map((s: any) => ({
    id: s.id,
    name: s.name,
    skills: [] as string[],
    activeTasks: s.activeTasks ?? 0,
  }))

const adminIssues = async (): Promise<Issue[]> => list((await api.get('/admin/issues')).data).map(toIssue)
const adminBookings = async (): Promise<Booking[]> => list((await api.get('/admin/bookings')).data).map(toBooking)

// ---------- API ----------
export const realApi: Api = {
  buildings,
  classrooms,
  facilities: async () => list((await api.get('/facilities')).data).map((f) => ({ id: f.id, name: f.name })),
  toggleBlock: async (id) => {
    const room = (await classrooms()).find((r) => r.id === id)
    await api.patch(`/admin/classrooms/${id}/status`, { status: room?.blocked ? 'AVAILABLE' : 'UNDER_MAINTENANCE' })
    return true
  },

  bookings: adminBookings,
  cancelBooking: async (id) => {
    try {
      try {
        await api.delete(`/bookings/${id}`) // representative cancelling their own
      } catch (e: any) {
        if (e?.response?.status !== 403) throw e
        await api.delete(`/admin/bookings/${id}`) // admin cancelling
      }
    } catch (e) {
      toast.error(errMsg(e))
      throw e
    }
    return true
  },

  issues: adminIssues,
  staff,
  assignIssue: async (id, name) => {
    const s = (await staff()).find((x) => x.name === name)
    if (!s) throw new Error('Staff member not found')
    await api.patch(`/admin/issues/${id}/assign`, { staffId: s.id })
    return true
  },
  setIssueStatus: async (id, status) => {
    if (status !== 'VERIFIED') throw new Error('Only verify is supported from the admin panel')
    await api.patch(`/admin/issues/${id}/verify`)
    return true
  },

  todaysPeriods: async (): Promise<Period[]> =>
    list((await api.get('/timetable/today')).data).map((e: any) => ({
      id: e.id,
      label: `${e.periodNumber ? `Period ${e.periodNumber}` : 'Class'} · ${e.startTime}–${e.endTime}${e.subject ? ` · ${e.subject}` : ''}`,
      startTime: e.startTime,
      endTime: e.endTime,
    })),

  availableRooms: async (f): Promise<RoomResult[]> => {
    const params: Record<string, string | number> = { startTime: f.period.startTime, endTime: f.period.endTime }
    if (f.capacity) params.minCapacity = f.capacity
    if (f.buildingId) params.buildingId = f.buildingId
    if (f.facilityIds.length) params.facilityIds = f.facilityIds.join(',')
    const [b, r] = await Promise.all([rawBuildings(), api.get('/classrooms/available', { params })])
    const bmap = Object.fromEntries(b.map((x) => [x.id, x.name]))
    return list(r.data)
      .map((c) => toRoom(c, bmap))
      .filter((c) => !c.blocked)
      .map((c) => ({ ...c, free: true, reason: null }))
  },

  createBooking: async (v) => {
    try {
      const r = await api.post('/bookings', { timetableEntryId: v.timetableEntryId, classroomId: v.classroomId })
      return toBooking(r.data)
    } catch (e) {
      throw new Error(errMsg(e))
    }
  },
  myBookings: async () => list((await api.get('/bookings/mine')).data).map(toBooking),

  myIssues: async () => list((await api.get('/maintenance/mine')).data).map(toIssue),
  reportIssue: async (v) => {
    const fd = new FormData()
    fd.append('classroomId', v.classroomId)
    fd.append('title', v.title)
    fd.append('description', v.description)
    fd.append('category', v.category)
    fd.append('priority', v.priority)
    v.files.forEach((f) => fd.append('images', f))
    try {
      return toIssue((await api.post('/maintenance', fd)).data)
    } catch (e) {
      throw new Error(errMsg(e))
    }
  },

  notifications: async () => list((await api.get('/notifications')).data).map(toNote),
  markRead: async (id) => {
    await api.patch(`/notifications/${id}/read`)
    return true
  },

  stats: async () => {
    const [b, rooms, issues, bookings] = await Promise.all([buildings(), classrooms(), adminIssues(), adminBookings()])
    const today = new Date().toISOString().slice(0, 10)
    return {
      buildings: b.length,
      classrooms: rooms.length,
      available: rooms.filter((r) => !r.blocked).length,
      todaysBookings: bookings.filter((x) => x.date === today && x.status === 'CONFIRMED').length,
      openIssues: issues.filter((i) => !['VERIFIED', 'REJECTED', 'RESOLVED'].includes(i.status)).length,
      critical: issues.filter((i) => i.priority === 'CRITICAL' && i.status !== 'VERIFIED').length,
      pendingAssign: issues.filter((i) => i.status === 'REPORTED').length,
      byCategory: Object.entries(
        issues.reduce<Record<string, number>>((a, i) => ((a[i.category] = (a[i.category] || 0) + 1), a), {})
      ).map(([name, count]) => ({ name, count })),
    }
  },
}