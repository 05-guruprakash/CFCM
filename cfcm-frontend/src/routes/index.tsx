import type { ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import Login from '@/pages/auth/Login'
import ProtectedRoute from './ProtectedRoute'
import AppLayout from '@/components/layout/AppLayout'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import { NAV } from '@/lib/nav'
import type { Role } from '@/types'
import Overview from '@/pages/admin/Overview'
import Campus from '@/pages/admin/Campus'
import Classrooms from '@/pages/admin/Classrooms'
import Reservations from '@/pages/admin/Reservations'
import Maintenance from '@/pages/admin/Maintenance'
import UserOverview from '@/pages/user/Overview'
import FindClassroom from '@/pages/user/FindClassroom'
import MyReservations from '@/pages/user/MyReservations'
import ReportIssue from '@/pages/user/ReportIssue'
import MyReports from '@/pages/user/MyReports'
import Notifications from '@/pages/user/Notifications'
import TodayClasses from '@/pages/faculty/TodayClasses'

const Placeholder = ({ name }: { name: string }) => (
  <div className="text-sm text-muted-foreground">{name} page, coming soon</div>
)

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  return <Navigate to={user ? HOME_BY_ROLE[user.role] : '/login'} replace />
}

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
  { path: '/', element: <RootRedirect /> },
  { path: '/login', element: <Login /> },
  guarded('ADMIN', {
    '/admin': <Overview />,
    '/admin/campus': <Campus />,
    '/admin/classrooms': <Classrooms />,
    '/admin/bookings': <Reservations />,
    '/admin/maintenance': <Maintenance />,
  }),
  guarded('REPRESENTATIVE', {
    '/app': <UserOverview />,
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
  guarded('STAFF', { '/staff/notifications': <Notifications /> }),
  { path: '*', element: <Navigate to="/" replace /> },
])