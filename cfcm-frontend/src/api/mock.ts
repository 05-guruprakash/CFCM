import type { AppNotification, Booking, Building, Classroom, Issue, IssuePriority, IssueStatus, StaffMember } from '@/types'

const wait = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 250))

export const PERIODS = ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6', 'Period 7', 'Period 8']

const buildings: Building[] = [
  { id: 'b1', name: 'Main Block', floors: 4 },
  { id: 'b2', name: 'IT Block', floors: 3 },
  { id: 'b3', name: 'Science Block', floors: 3 },
]

const classrooms: Classroom[] = [
  { id: 'c1', name: 'A101', building: 'Main Block', floor: 1, capacity: 60, type: 'CLASSROOM', facilities: ['Projector', 'AC', 'Whiteboard'], blocked: false },
  { id: 'c2', name: 'A204', building: 'Main Block', floor: 2, capacity: 50, type: 'CLASSROOM', facilities: ['Projector', 'Whiteboard'], blocked: true },
  { id: 'c3', name: 'A305', building: 'Main Block', floor: 3, capacity: 40, type: 'CLASSROOM', facilities: ['Smart Board', 'AC'], blocked: false },
  { id: 'c4', name: 'B102', building: 'IT Block', floor: 1, capacity: 70, type: 'CLASSROOM', facilities: ['Projector', 'AC', 'Audio'], blocked: false },
  { id: 'c5', name: 'B201 Lab', building: 'IT Block', floor: 2, capacity: 45, type: 'LAB', facilities: ['Computers', 'AC', 'Wi-Fi'], blocked: false },
  { id: 'c6', name: 'B202 Lab', building: 'IT Block', floor: 2, capacity: 45, type: 'LAB', facilities: ['Computers', 'Wi-Fi'], blocked: false },
  { id: 'c7', name: 'B301', building: 'IT Block', floor: 3, capacity: 55, type: 'CLASSROOM', facilities: ['Projector', 'Whiteboard'], blocked: false },
  { id: 'c8', name: 'C101 Lab', building: 'Science Block', floor: 1, capacity: 30, type: 'LAB', facilities: ['Lab Equipment'], blocked: false },
  { id: 'c9', name: 'C203', building: 'Science Block', floor: 2, capacity: 80, type: 'CLASSROOM', facilities: ['Projector', 'AC', 'Audio'], blocked: false },
  { id: 'c10', name: 'C301', building: 'Science Block', floor: 3, capacity: 35, type: 'CLASSROOM', facilities: ['Whiteboard'], blocked: false },
]

const bookings: Booking[] = [
  { id: 'bk1', room: 'A101', building: 'Main Block', date: '2026-12-18', period: 'Period 3', bookedBy: 'rep', status: 'CONFIRMED' },
  { id: 'bk2', room: 'B102', building: 'IT Block', date: '2026-12-18', period: 'Period 5', bookedBy: 'Divya S', status: 'CONFIRMED' },
  { id: 'bk3', room: 'C203', building: 'Science Block', date: '2026-12-17', period: 'Period 2', bookedBy: 'rep', status: 'COMPLETED' },
  { id: 'bk4', room: 'A305', building: 'Main Block', date: '2026-12-19', period: 'Period 4', bookedBy: 'Divya S', status: 'CONFIRMED' },
  { id: 'bk5', room: 'B301', building: 'IT Block', date: '2026-12-16', period: 'Period 1', bookedBy: 'rep', status: 'CANCELLED' },
]

const issues: Issue[] = [
  { id: 'IS-101', title: 'Power socket sparking', category: 'ELECTRICAL', priority: 'CRITICAL', status: 'REPORTED', room: 'A204', building: 'Main Block', reporter: 'rep', assignedTo: null, createdAt: '2026-12-18' },
  { id: 'IS-102', title: 'Projector not turning on', category: 'PROJECTOR', priority: 'HIGH', status: 'ASSIGNED', room: 'B102', building: 'IT Block', reporter: 'Divya S', assignedTo: 'Ravi', createdAt: '2026-12-17' },
  { id: 'IS-103', title: 'AC leaking water', category: 'AIR_CONDITIONING', priority: 'MEDIUM', status: 'IN_PROGRESS', room: 'A101', building: 'Main Block', reporter: 'rep', assignedTo: 'Meena', createdAt: '2026-12-16' },
  { id: 'IS-104', title: 'Broken benches', category: 'FURNITURE', priority: 'LOW', status: 'RESOLVED', room: 'C301', building: 'Science Block', reporter: 'Divya S', assignedTo: 'Ravi', createdAt: '2026-12-14' },
  { id: 'IS-105', title: 'Wi-Fi down in lab', category: 'NETWORK', priority: 'HIGH', status: 'REPORTED', room: 'B201 Lab', building: 'IT Block', reporter: 'rep', assignedTo: null, createdAt: '2026-12-18' },
]

const staff: StaffMember[] = [
  { id: 's1', name: 'Ravi', skills: ['ELECTRICAL', 'PROJECTOR', 'FURNITURE'], activeTasks: 1 },
  { id: 's2', name: 'Meena', skills: ['AIR_CONDITIONING', 'PLUMBING'], activeTasks: 1 },
  { id: 's3', name: 'Karthik', skills: ['NETWORK', 'CLEANING'], activeTasks: 0 },
]

const notifications: AppNotification[] = [
  { id: 'n1', title: 'Booking confirmed', body: 'A101, Period 3 on 2026-12-18', read: false, createdAt: '2026-12-18' },
  { id: 'n2', title: 'Issue update', body: 'IS-103 is now In Progress', read: false, createdAt: '2026-12-17' },
]

export const mockApi = {
  buildings: () => wait(buildings),
  classrooms: () => wait(classrooms),
  toggleBlock: (id: string) => {
    const c = classrooms.find((x) => x.id === id)
    if (c) c.blocked = !c.blocked
    return wait(true)
  },
  bookings: () => wait(bookings),
  cancelBooking: (id: string) => {
    const b = bookings.find((x) => x.id === id)
    if (b) b.status = 'CANCELLED'
    return wait(true)
  },
  issues: () => wait(issues),
  staff: () => wait(staff),
  assignIssue: (id: string, name: string) => {
    const i = issues.find((x) => x.id === id)
    if (i) { i.assignedTo = name; i.status = 'ASSIGNED' }
    return wait(true)
  },
  setIssueStatus: (id: string, status: IssueStatus) => {
    const i = issues.find((x) => x.id === id)
    if (i) i.status = status
    return wait(true)
  },

  searchRooms: (f: { date: string; period: string; capacity: number; building: string; facilities: string[] }) =>
    wait(
      classrooms
        .filter((c) => c.capacity >= f.capacity && (!f.building || c.building === f.building) && f.facilities.every((x) => c.facilities.includes(x)))
        .map((c) => {
          const taken = bookings.some((b) => b.room === c.name && b.date === f.date && b.period === f.period && b.status === 'CONFIRMED')
          const reason = c.blocked ? 'Under maintenance' : taken ? 'Already booked' : null
          return { ...c, free: !reason, reason }
        })
        .sort((a, b) => Number(b.free) - Number(a.free) || a.capacity - b.capacity)
    ),
  createBooking: (v: { room: string; building: string; date: string; period: string; bookedBy: string }) => {
    const room = classrooms.find((c) => c.name === v.room)
    if (!room) return Promise.reject(new Error('Room not found'))
    if (v.date < new Date().toISOString().slice(0, 10)) return Promise.reject(new Error('Past dates cannot be booked'))
    if (room.blocked) return Promise.reject(new Error('Room is under maintenance'))
    if (bookings.some((b) => b.room === v.room && b.date === v.date && b.period === v.period && b.status === 'CONFIRMED'))
      return Promise.reject(new Error('Room already booked for this period'))
    const b: Booking = { id: `bk${Date.now()}`, ...v, status: 'CONFIRMED' }
    bookings.unshift(b)
    notifications.unshift({ id: `n${Date.now()}`, title: 'Booking confirmed', body: `${v.room}, ${v.period} on ${v.date}`, read: false, createdAt: v.date })
    return wait(b)
  },
  myBookings: (name: string) => wait(bookings.filter((b) => b.bookedBy === name)),
  myIssues: (name: string) => wait(issues.filter((i) => i.reporter === name)),
  reportIssue: (v: { title: string; description: string; category: string; priority: IssuePriority; room: string; building: string; reporter: string; images: string[] }) => {
    const i: Issue = { id: `IS-${101 + issues.length}`, ...v, status: 'REPORTED', assignedTo: null, createdAt: new Date().toISOString().slice(0, 10) }
    issues.unshift(i)
    return wait(i)
  },
  notifications: () => wait(notifications),
  markRead: (id: string) => {
    const n = notifications.find((x) => x.id === id)
    if (n) n.read = true
    return wait(true)
  },

  stats: () =>
    wait({
      buildings: buildings.length,
      classrooms: classrooms.length,
      available: classrooms.filter((c) => !c.blocked).length,
      todaysBookings: bookings.filter((b) => b.date === '2026-12-18' && b.status === 'CONFIRMED').length,
      openIssues: issues.filter((i) => !['VERIFIED', 'REJECTED', 'RESOLVED'].includes(i.status)).length,
      critical: issues.filter((i) => i.priority === 'CRITICAL' && i.status !== 'VERIFIED').length,
      pendingAssign: issues.filter((i) => i.status === 'REPORTED').length,
      byCategory: Object.entries(
        issues.reduce<Record<string, number>>((a, i) => ((a[i.category] = (a[i.category] || 0) + 1), a), {})
      ).map(([name, count]) => ({ name, count })),
    }),
}