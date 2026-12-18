import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CubeIcon } from '@phosphor-icons/react'
import { buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import { cn } from '@/lib/utils'
import ThemeToggle from './ThemeToggle'

const LINKS = [
  ['Campus', '#campus'],
  ['How it works', '#how'],
  ['Seats', '#seats'],
  ['Features', '#features'],
  ['Roles', '#roles'],
]

export default function Navbar() {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled ? 'border-b bg-background/75 backdrop-blur-xl' : 'bg-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
            <CubeIcon weight="fill" className="size-5" />
          </span>
          <span className="text-lg">CFCM</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="rounded-lg px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {user ? (
            <Link to={HOME_BY_ROLE[user.role]} className={buttonVariants({ size: 'default' })}>Dashboard</Link>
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