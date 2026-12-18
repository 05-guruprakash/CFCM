import type { Role } from '@/types'

export const HOME_BY_ROLE: Record<Role, string> = {
  ADMIN: '/admin',
  REPRESENTATIVE: '/app',
  FACULTY: '/faculty',
  STAFF: '/staff',
  STUDENT: '/student',
}