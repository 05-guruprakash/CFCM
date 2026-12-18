import type { ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import Home from '@/pages/home/Home'
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import ProtectedRoute from './ProtectedRoute'
import AppLayout from '@/components/layout/AppLayout'
import { NAV } from '@/lib/nav'
import type { Role } from '@/types'
import Overview from '@/pages/admin/Overview'
import Classrooms from '@/pages/admin/Classrooms'
import Reservations from '@/pages/admin/Reservations'
import Maintenance from '@/pages/admin/Maintenance'
import CampusExplorer from '@/pages/campus/CampusExplorer'
import UserOverview from '@/pages/user/Overview'
import FindClassroom from '@/pages/user/FindClassroom'
import MyReservations from '@/pages/user/MyReservations'
import ReportIssue from '@/pages/user/ReportIssue'
import MyReports from '@/pages/user/MyReports'
import Notifications from '@/pages/user/Notifications'
import TodayClasses from '@/pages/faculty/TodayClasses'
import Users from '@/pages/admin/Users'
import Settings from '@/pages/admin/Settings'
import Workforce from '@/pages/admin/Workforce'
import Analytics from '@/pages/admin/Analytics'
import MyTasks from '@/pages/staff/MyTasks'
import TaskHistory from '@/pages/staff/TaskHistory'
import Profile from '@/pages/staff/Profile'

const Placeholder = ({ name }: { name: string }) => (
  <div className="grid min-h-[40vh] place-items-center border border-dashed font-mono text-xs tracking-widest text-muted-foreground uppercase">
    {name} is coming soon
  </div>
)

const guarded = (role: Role, real: Record<string, ReactNode> = {}) => ({
  element: <ProtectedRoute roles={[role]} />,
  children: [
    {
      element: <AppLayout />,
      children: NAV[role].map((n) => ({ path: n.to, element: real[n.to] ?? <Placeholder name={n.label} /> })),
    },
  ],
})

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  guarded('ADMIN', {
    '/admin': <Overview />,
    '/admin/campus': <CampusExplorer />,
    '/admin/classrooms': <Classrooms />,
    '/admin/bookings': <Reservations />,
    '/admin/maintenance': <Maintenance />,
    '/admin/workforce': <Workforce />,
    '/admin/analytics': <Analytics />,
    '/admin/users': <Users />,
    '/admin/settings': <Settings />,
  }),
  guarded('REPRESENTATIVE', {
    '/app': <UserOverview />,
    '/app/campus': <CampusExplorer />,
    '/app/classrooms': <FindClassroom />,
    '/app/bookings': <MyReservations />,
    '/app/report': <ReportIssue />,
    '/app/reports': <MyReports />,
    '/app/notifications': <Notifications />,
  }),
  guarded('FACULTY', {
    '/faculty': <TodayClasses />,
    '/faculty/notifications': <Notifications />,
  }),
  guarded('STAFF', {
    '/staff': <MyTasks />,
    '/staff/history': <TaskHistory />,
    '/staff/profile': <Profile />,
    '/staff/notifications': <Notifications />,
  }),
  guarded('STUDENT', {
    '/student': <CampusExplorer />,
    '/student/campus': <CampusExplorer />,
    '/student/notifications': <Notifications />,
  }),
  { path: '*', element: <Navigate to="/" replace /> },
])