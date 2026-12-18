export type Role = 'ADMIN' | 'REPRESENTATIVE' | 'FACULTY' | 'STAFF' | 'STUDENT'
export interface User { id: string; name: string; email: string; role: Role }
export interface ApiBuilding { id: string; name: string; code: string }
export interface ApiClassroom {
  id: string; name: string; floor: number; capacity: number
  status: 'AVAILABLE' | 'UNDER_MAINTENANCE'
  building: ApiBuilding
  facilities: { id: string; name: string }[]
}
export interface ApiBooking {
  id: string; date: string; startAt: string; endAt: string; status: 'CONFIRMED' | 'CANCELLED'
  classroom: { id: string; name: string; floor: number; building: ApiBuilding }
}
export interface ApiTimetableEntry {
  id: string; periodNumber: number | null; startTime: string; endTime: string; subject: string
  faculty: string | null; facultyUser: { id: string; name: string } | null
  expectedStrength: number | null; booking: ApiBooking | null
}
export interface TodayTimetable {
  date: string
  bookingWindow: { start: string; end: string; isOpen: boolean }
  entries: ApiTimetableEntry[]
}
