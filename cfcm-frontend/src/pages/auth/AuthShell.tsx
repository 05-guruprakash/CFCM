import { lazy, Suspense, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import ThemeToggle from '@/components/marketing/ThemeToggle'

const Hero3D = lazy(() => import('@/components/marketing/Hero3D'))

export default function AuthShell({ title, subtitle, children, footer }: {
  title: string; subtitle: string; children: ReactNode; footer: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-heading text-sm font-bold tracking-[0.35em]">CFCM</Link>
          <ThemeToggle />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10"
        >
          <h1 className="text-3xl font-bold uppercase">{title}</h1>
          <p className="mt-2 mb-8 text-muted-foreground">{subtitle}</p>
          {children}
          <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
        </motion.div>
      </div>

      <div className="relative hidden overflow-hidden bg-black text-white lg:block">
        <Suspense fallback={null}><div className="absolute inset-0"><Hero3D /></div></Suspense>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-12">
          <h2 className="font-heading text-2xl font-bold uppercase">Your campus, in three dimensions.</h2>
          <p className="mt-2 max-w-sm text-sm text-white/60">Find a room, step inside, pick your seat.</p>
        </div>
      </div>
    </div>
  )
}