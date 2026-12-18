import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { NAV } from '@/lib/nav'
import { Button } from '@/components/ui/button'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  if (!user) return null

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className={`${open ? 'block' : 'hidden'} fixed inset-y-0 left-0 z-20 w-56 border-r bg-background md:static md:block`}>
        <div className="px-5 py-4 text-lg font-semibold">CFCM</div>
        <nav className="space-y-0.5 px-3">
          {NAV[user.role].map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm ${isActive ? 'bg-muted font-medium' : 'text-muted-foreground hover:bg-muted/60'}`
              }
            >
              <n.icon className="size-4" />
              {n.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-background px-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(!open)}>
            <Menu className="size-4" />
          </Button>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">{user.name} · {user.role}</span>
            <Button variant="outline" size="sm" onClick={() => { logout(); navigate('/login') }}>
              <LogOut className="size-4" /> Logout
            </Button>
          </div>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}