import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import type { Role } from '@/types'

export default function ProtectedRoute({ roles }: { roles: Role[] }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8 text-sm text-muted-foreground">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={HOME_BY_ROLE[user.role]} replace />
  return <Outlet />
}
