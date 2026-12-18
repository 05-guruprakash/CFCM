import { lazy, Suspense, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRightIcon, BellRingingIcon, BuildingsIcon, CalendarCheckIcon, ChalkboardTeacherIcon,
  GraduationCapIcon, LightningIcon, MagnifyingGlassIcon, ShieldCheckIcon, UsersThreeIcon, WrenchIcon,
} from '@phosphor-icons/react'
import Navbar from '@/components/marketing/Navbar'
import Footer from '@/components/marketing/Footer'
import { CountUp, Reveal } from '@/components/marketing/Reveal'
import { Button, buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import { cn } from '@/lib/utils'
import Assistant from '@/components/shared/Assistant'

const Hero3D = lazy(() => import('@/components/marketing/Hero3D'))
const CampusModel = lazy(() => import('@/components/marketing/CampusModel'))
const MiniRoom = lazy(() => import('@/components/marketing/MiniRoom'))

const field = 'h-10 w-full bg-transparent px-0 font-mono text-sm outline-none'

function Hero() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const submit = (e: FormEvent) => { e.preventDefault(); navigate(user ? HOME_BY_ROLE[user.role] : '/login') }

  return (
    <section className="relative overflow-hidden pt-32 pb-20">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[11px] tracking-widest uppercase">
            <span className="size-1.5 animate-pulse bg-foreground" /> Live classroom availability
          </motion.p>
          <h1 className="text-4xl leading-[1.05] font-bold uppercase sm:text-6xl lg:text-7xl">
            {['Find your room.', 'Pick your seat.'].map((l, i) => (
              <motion.span key={l} className={cn('block', i === 1 && 'text-gradient')}
                initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.2 + i * 0.14, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>{l}</motion.span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="mt-6 max-w-lg text-lg text-muted-foreground">
            Fly through your campus in 3D, step into any classroom and reserve the exact bench you want. No clashes, no guessing.
          </motion.p>

          <motion.form onSubmit={submit} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.8 }}
            className="mt-9 grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.1fr_0.8fr_auto]">
            {[
              { l: 'Building', n: <select className={field} defaultValue=""><option value="">Any</option><option>Block A</option><option>Science Block</option><option>Technology Block</option></select> },
              { l: 'Date', n: <input type="date" className={field} defaultValue={new Date().toISOString().slice(0, 10)} /> },
              { l: 'Period', n: <select className={field} defaultValue="1"><option value="1">P1 · 09:00</option><option value="2">P2 · 09:50</option><option value="3">P3 · 11:00</option><option value="4">P4 · 14:00</option></select> },
              { l: 'Seats', n: <input type="number" min={1} placeholder="40" className={field} /> },
            ].map((f) => (
              <label key={f.l} className="bg-background px-3.5 py-2">
                <span className="block font-mono text-[10px] tracking-widest text-muted-foreground uppercase">{f.l}</span>{f.n}
              </label>
            ))}
            <Button type="submit" size="lg" className="h-auto min-h-14 rounded-none px-7"><MagnifyingGlassIcon weight="bold" className="size-5" /> Search</Button>
          </motion.form>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 1 }}
          className="relative hidden h-[480px] overflow-hidden border bg-black lg:block">
          <Suspense fallback={null}><Hero3D /></Suspense>
          <div className="pointer-events-none absolute top-4 left-4 border border-white/30 bg-black/60 px-3 py-2 font-mono text-[10px] tracking-widest text-white uppercase">
            Room 204 · Floor 2<br /><span className="text-white/60">Free · 60 seats</span>
          </div>
          <div className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2 border border-white/30 bg-black/60 px-3 py-2 font-mono text-[10px] tracking-widest text-white uppercase">
            <BellRingingIcon weight="fill" className="size-4" /> Faculty notified
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function Stats() {
  const items = [{ n: 3, s: '', l: 'Buildings' }, { n: 12, s: '', l: 'Classrooms' }, { n: 480, s: '+', l: 'Seats' }, { n: 0, s: '', l: 'Double bookings' }]
  return (
    <section className="border-y">
      <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.l} delay={i * 0.08} className="border-r px-5 py-10 text-center last:border-r-0">
            <CountUp to={it.n} suffix={it.s} className="font-heading text-4xl font-bold md:text-5xl" />
            <p className="mt-2 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">{it.l}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const Head = ({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) => (
  <Reveal className="mx-auto mb-14 max-w-2xl text-center">
    <p className="mb-3 font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">{eyebrow}</p>
    <h2 className="text-3xl font-bold uppercase sm:text-4xl">{title}</h2>
    {sub && <p className="mt-4 text-lg text-muted-foreground">{sub}</p>}
  </Reveal>
)

function Campus() {
  return (
    <section id="campus" className="mx-auto max-w-7xl px-5 py-28">
      <Head eyebrow="Your campus" title="Every building, one map." sub="Drag to rotate. Sign in to step inside." />
      <Reveal>
        <div className="relative h-[420px] overflow-hidden border bg-black">
          <Suspense fallback={null}><CampusModel className="h-full w-full" /></Suspense>
        </div>
      </Reveal>
    </section>
  )
}

function How() {
  const steps = [
    { icon: MagnifyingGlassIcon, t: 'Search', d: 'Pick your period and class size. Only truly free rooms show up, smallest fit first.' },
    { icon: CalendarCheckIcon, t: 'Book', d: 'One tap. A database lock makes double booking impossible, even at 9:00 sharp.' },
    { icon: BellRingingIcon, t: 'Everyone knows', d: 'Faculty, admin and maintenance are notified instantly.' },
  ]
  return (
    <section id="how" className="border-y py-28">
      <div className="mx-auto max-w-7xl px-5">
        <Head eyebrow="How it works" title="Booked in 10 seconds." />
        <div className="grid gap-px border bg-border md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.12} className="bg-background">
              <div className="relative h-full p-8">
                <span className="absolute top-6 right-7 font-mono text-5xl font-bold text-muted-foreground/15">0{i + 1}</span>
                <s.icon weight="light" className="mb-6 size-9" />
                <h3 className="text-lg font-bold uppercase">{s.t}</h3>
                <p className="mt-2 text-muted-foreground">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Seats() {
  const [label, setLabel] = useState<string | null>(null)
  return (
    <section id="seats" className="mx-auto max-w-7xl px-5 py-28">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <Reveal>
          <p className="mb-3 font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">Seat-level booking</p>
          <h2 className="text-3xl font-bold uppercase sm:text-4xl">Choose the exact bench.</h2>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">Walk into a 3D classroom, see which benches are taken, and grab your favourite. Try it, click a bench.</p>
          <p className="mt-8 border-l-2 border-foreground pl-4 font-mono text-sm uppercase">{label ?? 'No bench selected'}</p>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="h-[380px] overflow-hidden border">
            <Suspense fallback={null}><MiniRoom interactive rows={5} cols={6} className="h-full w-full" onPick={setLabel} /></Suspense>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Features() {
  const f = [
    { icon: LightningIcon, t: 'Clash-proof booking', d: 'Serializable transactions plus a Postgres exclusion constraint.', span: 'md:col-span-2' },
    { icon: BuildingsIcon, t: '3D campus map', d: 'Buildings, floors, rooms. Explore like a map.', span: '' },
    { icon: WrenchIcon, t: 'Maintenance tracking', d: 'Report with photos, assign, resolve, verify.', span: '' },
    { icon: BellRingingIcon, t: 'Real-time alerts', d: 'Room changes reach faculty the moment they happen.', span: '' },
    { icon: ShieldCheckIcon, t: 'Role-based access', d: 'Students, reps, faculty, staff and admins each see what they need.', span: 'md:col-span-2' },
  ]
  return (
    <section id="features" className="border-t py-28">
      <div className="mx-auto max-w-7xl px-5">
        <Head eyebrow="Features" title="Everything a campus needs." />
        <div className="grid gap-px border bg-border md:grid-cols-3">
          {f.map((x, i) => (
            <Reveal key={x.t} delay={i * 0.06} className={cn('bg-background', x.span)}>
              <div className="group h-full p-8 transition-colors hover:bg-foreground hover:text-background">
                <x.icon weight="light" className="mb-5 size-8" />
                <h3 className="font-bold uppercase">{x.t}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground group-hover:text-background/70">{x.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Roles() {
  const r = [
    { icon: GraduationCapIcon, t: 'Students', d: 'Explore the campus, find a bench.' },
    { icon: UsersThreeIcon, t: 'Class reps', d: 'Book rooms and report issues in seconds.' },
    { icon: ChalkboardTeacherIcon, t: 'Faculty', d: 'See where every class sits today.' },
    { icon: ShieldCheckIcon, t: 'Admins', d: 'Oversee bookings, assign work, block rooms.' },
  ]
  return (
    <section id="roles" className="mx-auto max-w-7xl px-5 py-28">
      <Head eyebrow="Built for everyone" title="One platform. Four views." />
      <div className="grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {r.map((x, i) => (
          <Reveal key={x.t} delay={i * 0.08} className="bg-background">
            <div className="h-full p-7 text-center">
              <x.icon weight="light" className="mx-auto mb-4 size-9" />
              <h3 className="font-bold uppercase">{x.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{x.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="px-5 pb-28">
      <Reveal>
        <div className="mx-auto max-w-5xl bg-foreground px-8 py-16 text-center text-background">
          <h2 className="text-3xl font-bold uppercase sm:text-4xl">Your next class, already sorted.</h2>
          <p className="mx-auto mt-4 max-w-lg text-lg opacity-70">Create an account in under a minute.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className={cn(buttonVariants({ size: 'lg' }), 'bg-background text-foreground hover:bg-background/90')}>Get started <ArrowRightIcon weight="bold" /></Link>
            <Link to="/login" className={cn(buttonVariants({ size: 'lg', variant: 'ghost' }), 'text-background hover:bg-background/15 hover:text-background')}>I have an account</Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar /><Hero /><Stats /><Campus /><How /><Seats /><Features /><Roles /><CTA /><Footer /><Assistant />
    </div>
  )
}