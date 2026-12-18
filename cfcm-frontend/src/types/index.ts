export type Role = 'ADMIN' | 'REPRESENTATIVE' | 'STAFF'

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