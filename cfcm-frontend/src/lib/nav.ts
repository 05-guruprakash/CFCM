import { LayoutDashboard, Building2, DoorOpen, CalendarCheck, Wrench, Users, Settings, Search, FilePlus, FileText, Bell, ClipboardList, History, Box, Activity, Briefcase, UserRound, type LucideIcon } from 'lucide-react'
import type { Role } from '@/types'

export interface NavItem { to: string; label: string; icon: LucideIcon; end?: boolean }

export const NAV: Record<Role, NavItem[]> = {
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/campus', label: 'Campus 3D', icon: Box },
    { to: '/admin/classrooms', label: 'Classrooms', icon: DoorOpen },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
    { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/admin/workforce', label: 'Workforce', icon: Briefcase },
    { to: '/admin/analytics', label: 'Analytics', icon: Activity },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  REPRESENTATIVE: [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/app/campus', label: 'Campus 3D', icon: Box },
    { to: '/app/classrooms', label: 'Find Classroom', icon: Search },
    { to: '/app/bookings', label: 'My Bookings', icon: CalendarCheck },
    { to: '/app/report', label: 'Report Issue', icon: FilePlus },
    { to: '/app/reports', label: 'My Reports', icon: FileText },
    { to: '/app/notifications', label: 'Notifications', icon: Bell },
  ],
  FACULTY: [
    { to: '/faculty', label: "Today's Classes", icon: CalendarCheck, end: true },
    { to: '/faculty/notifications', label: 'Notifications', icon: Bell },
  ],
  STAFF: [
    { to: '/staff', label: 'My Tasks', icon: ClipboardList, end: true },
    { to: '/staff/history', label: 'Task History', icon: History },
    { to: '/staff/profile', label: 'Profile', icon: UserRound },
    { to: '/staff/notifications', label: 'Notifications', icon: Bell },
  ],
  STUDENT: [
    { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/student/campus', label: 'Campus Map', icon: Building2 },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
  ],
}