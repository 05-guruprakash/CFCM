import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, LogOut } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { NAV } from '@/lib/nav'
import { HOME_BY_ROLE } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import ThemeToggle from '@/components/marketing/ThemeToggle'
import Assistant from '@/components/shared/Assistant'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/70 px-4 backdrop-blur-xl md:px-8">
        <Link to="/" className="font-heading text-sm font-bold tracking-[0.35em]">CFCM</Link>
        <div className="flex items-center gap-1">
          <span className="mr-3 hidden font-mono text-[11px] tracking-widest text-muted-foreground uppercase sm:block">
            {user.name} / {user.role}
          </span>
          <ThemeToggle />
          <Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => navigate(`${HOME_BY_ROLE[user.role]}/notifications`)}>
            <Bell className="size-[18px]" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Logout" onClick={() => { logout(); navigate('/login') }}>
            <LogOut className="size-[18px]" />
          </Button>
        </div>
      </header>

      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="px-4 pt-6 pb-32 md:px-8"
      >
        <Outlet />
      </motion.main>

      <nav className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border bg-background/70 p-1.5 shadow-2xl backdrop-blur-2xl [scrollbar-width:none]">
          {NAV[user.role].map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} title={n.label} className="relative shrink-0">
              {({ isActive }) => (
                <span className={`relative flex items-center gap-2 rounded-full px-3.5 py-2.5 text-xs font-medium tracking-wide transition-colors ${isActive ? 'text-background' : 'text-muted-foreground hover:text-foreground'}`}>
                  {isActive && (
                    <motion.span
                      layoutId="dock-pill"
                      className="absolute inset-0 rounded-full bg-foreground"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <n.icon className="relative size-[18px]" />
                  {isActive && <span className="relative whitespace-nowrap">{n.label}</span>}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
      <Assistant />
    </div>
  )
}