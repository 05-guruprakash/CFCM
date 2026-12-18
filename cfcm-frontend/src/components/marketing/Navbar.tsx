import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import { cn } from '@/lib/utils'
import ThemeToggle from './ThemeToggle'

const LINKS = [['Campus', '#campus'], ['How', '#how'], ['Seats', '#seats'], ['Features', '#features'], ['Roles', '#roles']]

export default function Navbar() {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 12)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cn('fixed inset-x-0 top-0 z-40 transition-all duration-300', scrolled ? 'border-b bg-background/70 backdrop-blur-xl' : 'bg-transparent')}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="font-heading text-sm font-bold tracking-[0.35em]">CFCM</Link>
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map(([l, h]) => (
            <a key={h} href={h} className="px-3.5 py-2 font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground">{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {user ? (
            <Link to={HOME_BY_ROLE[user.role]} className={buttonVariants()}>Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className={cn(buttonVariants({ variant: 'ghost' }), 'hidden sm:inline-flex')}>Log in</Link>
              <Link to="/register" className={buttonVariants()}>Get started</Link>
            </>
          )}
        </div>
      </div>
    </motion.header>
  )
}