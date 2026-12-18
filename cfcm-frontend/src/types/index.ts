export type Role = 'ADMIN' | 'REPRESENTATIVE' | 'FACULTY' | 'STAFF' | 'STUDENT'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface Building { id: string; name: string; floors: number }

export interface Classroom {
  id: string
  name: string
  building: string
  floor: number
  capacity: number
  type: 'CLASSROOM' | 'LAB'
  facilities: string[]
  blocked: boolean
}

export type BookingStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
export interface Booking {
  id: string
  room: string
  building: string
  date: string
  period: string
  bookedBy: string
  status: BookingStatus
}

export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type IssueStatus = 'REPORTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'VERIFIED' | 'REJECTED'
export interface Issue {
  id: string
  title: string
  category: string
  priority: IssuePriority
  status: IssueStatus
  room: string
  building: string
  reporter: string
  assignedTo: string | null
  createdAt: string
  description?: string
  images?: string[]
}

export interface StaffMember { id: string; name: string; skills: string[]; activeTasks: number }

export interface AppNotification { id: string; title: string; body: string; read: boolean; createdAt: string }

/* ---------- Real backend shapes ---------- */

export interface ApiBuilding { id: string; name: string; code: string }

export interface ApiClassroom {
  id: string
  name: string
  floor: number
  capacity: number
  status: 'AVAILABLE' | 'UNDER_MAINTENANCE'
  building: ApiBuilding
  facilities: { id: string; name: string }[]
}

export interface ApiBooking {
  id: string
  date: string
  startAt: string
  endAt: string
  status: 'CONFIRMED' | 'CANCELLED'
  classroom: { id: string; name: string; floor: number; building: ApiBuilding }
}

export interface ApiTimetableEntry {
  id: string
  dayOfWeek: number
  periodNumber: number | null
  startTime: string
  endTime: string
  subject: string
  faculty: string | null
  facultyUser: { id: string; name: string } | null
  expectedStrength: number | null
  booking: ApiBooking | null
}

export interface TodayTimetable {
  date: string
  dayOfWeek: number
  bookingWindow: { start: string; end: string; isOpen: boolean }
  entries: ApiTimetableEntry[]
}

export interface FacultyClass {
  id: string
  periodNumber: number | null
  startTime: string
  endTime: string
  subject: string
  classGroup: { id: string; name: string }
  booking: ApiBooking | null
}

export interface FacultyToday { date: string; entries: FacultyClass[] }

export interface ApiNotification {
  id: string
  type: string
  title: string
  body: string
  readAt: string | null
  createdAt: string
}