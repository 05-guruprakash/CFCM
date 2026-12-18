import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, LogOut, Menu, X } from 'lucide-react'
import { CubeIcon } from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { NAV } from '@/lib/nav'
import { HOME_BY_ROLE } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import ThemeToggle from '@/components/marketing/ThemeToggle'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  if (!user) return null

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/" className="flex items-center gap-2.5 px-5 py-5 font-semibold tracking-tight">
        <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
          <CubeIcon weight="fill" className="size-5" />
        </span>
        <span className="text-lg">CFCM</span>
      </Link>

      <nav className="flex-1 space-y-1 px-3">
        {NAV[user.role].map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setOpen(false)} className="relative block">
            {({ isActive }) => (
              <span className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${isActive ? 'font-medium text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl bg-primary/10 ring-1 ring-primary/20"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <n.icon className="relative size-[18px]" />
                <span className="relative">{n.label}</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="m-3 rounded-2xl border bg-muted/40 p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-primary to-fuchsia-500 text-sm font-semibold text-white">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="text-[11px] tracking-wide text-muted-foreground uppercase">{user.role}</p>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-sidebar md:block">{sidebar}</aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden" />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 left-0 z-40 w-64 border-r bg-sidebar md:hidden"
            >
              <Button variant="ghost" size="icon-sm" className="absolute top-4 right-3" onClick={() => setOpen(false)}><X className="size-4" /></Button>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/75 px-4 backdrop-blur-xl">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)}><Menu className="size-5" /></Button>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => navigate(`${HOME_BY_ROLE[user.role]}/notifications`)}>
              <Bell className="size-[18px]" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => { logout(); navigate('/login') }}>
              <LogOut className="size-4" /> Logout
            </Button>
          </div>
        </header>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 p-4 md:p-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  )
}