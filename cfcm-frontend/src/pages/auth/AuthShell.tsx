import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CubeIcon } from '@phosphor-icons/react'
import IsoBlock from '@/components/marketing/IsoBlock'
import ThemeToggle from '@/components/marketing/ThemeToggle'

export default function AuthShell({ title, subtitle, children, footer }: {
  title: string; subtitle: string; children: ReactNode; footer: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-semibold">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
              <CubeIcon weight="fill" className="size-5" />
            </span>
            CFCM
          </Link>
          <ThemeToggle />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10"
        >
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 mb-8 text-muted-foreground">{subtitle}</p>
          {children}
          <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
        </motion.div>
      </div>

      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <div className="absolute -top-24 -left-24 size-96 animate-blob rounded-full bg-white/20 blur-3xl" />
        <div className="absolute -right-20 -bottom-24 size-96 animate-blob rounded-full bg-fuchsia-400/40 blur-3xl [animation-delay:-6s]" />
        <div className="relative grid h-full place-items-center p-12 text-primary-foreground">
          <div className="max-w-md text-center">
            <div className="animate-float">
              <IsoBlock floors={5} color="white" activeFloor={3} className="mx-auto w-72 drop-shadow-2xl" />
            </div>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight">Your whole campus, one tap away.</h2>
            <p className="mt-3 opacity-80">Book rooms, pick benches, report issues, and never double-book again.</p>
          </div>
        </div>
      </div>
    </div>
  )
}