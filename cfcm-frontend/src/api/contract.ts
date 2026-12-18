import type { AppNotification, Booking, Building, Classroom, Issue, IssuePriority, IssueStatus, StaffMember } from '@/types'

export interface Period { id: string; label: string; startTime: string; endTime: string }
export interface Facility { id: string; name: string }
export type RoomResult = Classroom & { free: boolean; reason: string | null }
export interface RoomFilter { period: Period; capacity: number; buildingId: string; facilityIds: string[] }
export interface ReportInput {
  classroomId: string
  title: string
  description: string
  category: string
  priority: IssuePriority
  files: File[]
  reporter: string
}
export interface Stats {
  buildings: number
  classrooms: number
  available: number
  todaysBookings: number
  openIssues: number
  critical: number
  pendingAssign: number
  byCategory: { name: string; count: number }[]
}

export interface Api {
  buildings(): Promise<Building[]>
  classrooms(): Promise<Classroom[]>
  facilities(): Promise<Facility[]>
  toggleBlock(id: string): Promise<boolean>
  bookings(): Promise<Booking[]>
  cancelBooking(id: string): Promise<boolean>
  issues(): Promise<Issue[]>
  staff(): Promise<StaffMember[]>
  assignIssue(id: string, name: string): Promise<boolean>
  setIssueStatus(id: string, status: IssueStatus): Promise<boolean>
  todaysPeriods(): Promise<Period[]>
  availableRooms(f: RoomFilter): Promise<RoomResult[]>
  createBooking(v: { timetableEntryId: string; classroomId: string; bookedBy?: string }): Promise<Booking>
  myBookings(name?: string): Promise<Booking[]>
  myIssues(name?: string): Promise<Issue[]>
  reportIssue(v: ReportInput): Promise<Issue>
  notifications(): Promise<AppNotification[]>
  markRead(id: string): Promise<boolean>
  stats(): Promise<Stats>
}