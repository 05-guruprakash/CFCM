import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRightIcon, BellRingingIcon, BuildingsIcon, CalendarCheckIcon, ChairIcon,
  ChalkboardTeacherIcon, CheckCircleIcon, GraduationCapIcon, LightningIcon,
  MagnifyingGlassIcon, ShieldCheckIcon, UsersThreeIcon, WrenchIcon,
} from '@phosphor-icons/react'
import Navbar from '@/components/marketing/Navbar'
import Footer from '@/components/marketing/Footer'
import IsoBlock from '@/components/marketing/IsoBlock'
import { CountUp, Reveal } from '@/components/marketing/Reveal'
import { Button, buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import { cn } from '@/lib/utils'

const selectCls =
  'h-11 w-full rounded-xl border border-transparent bg-transparent px-1 text-sm font-medium outline-none focus:ring-0'

/* ---------------------------------- HERO --------------------------------- */
function Hero() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const ref = useScroll()
  const yBlob = useTransform(ref.scrollY, [0, 600], [0, 120])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(user ? HOME_BY_ROLE[user.role] : '/login')
  }

  return (
    <section className="relative overflow-hidden pt-36 pb-24">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <motion.div style={{ y: yBlob }} className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-[8%] size-[420px] animate-blob rounded-full bg-primary/25 blur-[100px]" />
        <div className="absolute top-20 right-[6%] size-[380px] animate-blob rounded-full bg-fuchsia-500/20 blur-[100px] [animation-delay:-5s]" />
      </motion.div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background/70 px-3.5 py-1.5 text-xs font-medium backdrop-blur"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Live classroom availability
          </motion.div>

          <h1 className="text-5xl leading-[1.02] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
            {['Find your room.', 'Pick your'].map((line, i) => (
              <motion.span
                key={line}
                className="block"
                initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.2 + i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                {line}{i === 1 && <> <span className="text-gradient">seat.</span></>}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="mt-6 max-w-xl text-lg text-muted-foreground"
          >
            Browse your campus like a map, walk into any building, and reserve a classroom or the exact bench you want.
            No clashes, no chasing faculty, no guessing.
          </motion.p>

          {/* search card, OYO-style */}
          <motion.form
            onSubmit={submit}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 grid gap-2 rounded-3xl border bg-card/90 p-2.5 shadow-2xl shadow-primary/10 backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.1fr_0.8fr_auto]"
          >
            {[
              { label: 'Building', node: (
                <select className={selectCls} defaultValue="">
                  <option value="">Any building</option>
                  <option>Block A</option><option>Science Block</option><option>Technology Block</option>
                </select>
              ) },
              { label: 'Date', node: <input type="date" className={selectCls} defaultValue={new Date().toISOString().slice(0, 10)} /> },
              { label: 'Period', node: (
                <select className={selectCls} defaultValue="1">
                  <option value="1">Period 1 · 09:00</option><option value="2">Period 2 · 09:50</option>
                  <option value="3">Period 3 · 11:00</option><option value="4">Period 4 · 14:00</option>
                </select>
              ) },
              { label: 'Seats', node: <input type="number" min={1} placeholder="40" className={selectCls} /> },
            ].map((f) => (
              <label key={f.label} className="rounded-2xl px-3.5 py-2 transition-colors hover:bg-muted/70">
                <span className="block text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{f.label}</span>
                {f.node}
              </label>
            ))}
            <Button type="submit" size="lg" className="h-auto min-h-14 rounded-2xl px-7">
              <MagnifyingGlassIcon weight="bold" className="size-5" /> Search
            </Button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground"
          >
            {['No double bookings', 'Instant faculty alerts', 'Seat-level booking'].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5">
                <CheckCircleIcon weight="fill" className="size-4 text-emerald-500" /> {t}
              </span>
            ))}
          </motion.div>
        </div>

        {/* visual */}
        <div className="relative mx-auto hidden w-full max-w-md lg:block">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="animate-float"
          >
            <IsoBlock floors={5} activeFloor={2} className="w-full drop-shadow-2xl" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 }}
            className="absolute top-10 -left-6 animate-float-slow rounded-2xl border bg-card/95 px-4 py-3 shadow-xl backdrop-blur"
          >
            <p className="text-[11px] text-muted-foreground">Room 204 · Floor 2</p>
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <span className="size-2 rounded-full bg-emerald-500" /> Free · 60 seats
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3 }}
            className="absolute right-[-10px] bottom-24 animate-float rounded-2xl border bg-card/95 px-4 py-3 shadow-xl backdrop-blur [animation-delay:-2s]"
          >
            <p className="text-[11px] text-muted-foreground">Just now</p>
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <BellRingingIcon weight="fill" className="size-4 text-primary" /> Faculty notified
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* --------------------------------- STATS --------------------------------- */
function Stats() {
  const items = [
    { n: 3, s: '', l: 'Buildings mapped' },
    { n: 12, s: '', l: 'Classrooms live' },
    { n: 480, s: '+', l: 'Seats you can pick' },
    { n: 0, s: '', l: 'Double bookings, ever' },
  ]
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.l} delay={i * 0.08} className="text-center">
            <CountUp to={it.n} suffix={it.s} className="text-4xl font-semibold tracking-tight md:text-5xl" />
            <p className="mt-1 text-sm text-muted-foreground">{it.l}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------ SECTION HEAD ----------------------------- */
const Head = ({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) => (
  <Reveal className="mx-auto mb-14 max-w-2xl text-center">
    <p className="mb-3 text-sm font-medium tracking-widest text-primary uppercase">{eyebrow}</p>
    <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
    {sub && <p className="mt-4 text-lg text-muted-foreground">{sub}</p>}
  </Reveal>
)

/* -------------------------------- CAMPUS --------------------------------- */
function Campus() {
  const buildings = [
    { name: 'Block A', floors: 3, rooms: 5, color: 'oklch(0.55 0.24 277)', tag: 'Lecture halls' },
    { name: 'Science Block', floors: 2, rooms: 4, color: 'oklch(0.62 0.2 190)', tag: 'Labs & seminar' },
    { name: 'Technology Block', floors: 3, rooms: 3, color: 'oklch(0.65 0.22 330)', tag: 'Smart rooms' },
  ]
  return (
    <section id="campus" className="mx-auto max-w-7xl px-5 py-28">
      <Head eyebrow="Your campus" title="Every building, one map." sub="Zoom out to see the whole campus. Zoom in and step inside." />
      <div className="grid gap-6 md:grid-cols-3">
        {buildings.map((b, i) => (
          <Reveal key={b.name} delay={i * 0.1}>
            <motion.div
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="group relative overflow-hidden rounded-3xl border bg-card p-6"
            >
              <div className="absolute -top-16 -right-16 size-48 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-40" style={{ background: b.color }} />
              <IsoBlock floors={b.floors + 1} color={b.color} className="mx-auto h-56 transition-transform duration-500 group-hover:scale-105" />
              <div className="mt-2 flex items-end justify-between">
                <div>
                  <h3 className="text-xl font-semibold">{b.name}</h3>
                  <p className="text-sm text-muted-foreground">{b.tag} · {b.floors} floors · {b.rooms} rooms</p>
                </div>
                <span className="grid size-10 place-items-center rounded-full bg-muted transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                  <ArrowRightIcon weight="bold" className="size-4 -rotate-45 transition-transform group-hover:rotate-0" />
                </span>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------------------------------- HOW ---------------------------------- */
function How() {
  const steps = [
    { icon: MagnifyingGlassIcon, t: 'Search', d: 'Pick your period and class size. We show only rooms that are truly free, smallest fit first.' },
    { icon: CalendarCheckIcon, t: 'Book', d: 'One tap. A database-level lock makes double booking impossible, even at 9:00 sharp.' },
    { icon: BellRingingIcon, t: 'Everyone knows', d: 'Faculty, admin and maintenance are notified instantly. Cancel and it all updates.' },
  ]
  return (
    <section id="how" className="border-y bg-muted/30 py-28">
      <div className="mx-auto max-w-7xl px-5">
        <Head eyebrow="How it works" title="From “where’s our class?” to booked in 10 seconds." />
        <div className="relative grid gap-6 md:grid-cols-3">
          <div className="absolute top-14 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.12}>
              <div className="relative rounded-3xl border bg-card p-7 transition-shadow hover:shadow-xl hover:shadow-primary/10">
                <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <s.icon weight="duotone" className="size-7" />
                </span>
                <span className="absolute top-6 right-7 font-mono text-5xl font-semibold text-muted-foreground/15">0{i + 1}</span>
                <h3 className="text-xl font-semibold">{s.t}</h3>
                <p className="mt-2 text-muted-foreground">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ SEAT PREVIEW ----------------------------- */
const ROWS = ['A', 'B', 'C', 'D', 'E']
const TAKEN = new Set(['A2', 'A5', 'B3', 'B4', 'C1', 'C6', 'D2', 'D3', 'E5'])

function Seats() {
  const [picked, setPicked] = useState<string | null>('C3')
  const label = picked ? `Row ${picked[0]} · Bench ${picked[1]}` : 'Pick a bench'

  return (
    <section id="seats" className="mx-auto max-w-7xl px-5 py-28">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-widest text-primary uppercase">Seat-level booking</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">Choose the exact bench.</h2>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            Walk into a 3D classroom, see which benches are taken, and grab your favourite one.
            Front row, window side, or right under the AC.
          </p>
          <ul className="mt-8 space-y-3">
            {['Search by row and bench number', 'Live availability, updated as people book', 'Your seat highlighted in the 3D room'].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <CheckCircleIcon weight="fill" className="size-5 text-primary" /> {t}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="rounded-3xl border bg-card p-6 shadow-xl shadow-primary/5 sm:p-8">
            <div className="mx-auto mb-8 h-2.5 w-2/3 rounded-full bg-gradient-to-r from-transparent via-foreground/30 to-transparent" />
            <p className="mb-6 text-center text-xs tracking-widest text-muted-foreground uppercase">Board</p>
            <div className="space-y-3" style={{ perspective: 900 }}>
              {ROWS.map((r, ri) => (
                <div key={r} className="flex items-center justify-center gap-2.5" style={{ transform: `rotateX(${(4 - ri) * 3}deg)` }}>
                  <span className="w-4 font-mono text-xs text-muted-foreground">{r}</span>
                  {[1, 2, 3, 4, 5, 6].map((n) => {
                    const id = `${r}${n}`
                    const taken = TAKEN.has(id)
                    const sel = picked === id
                    return (
                      <motion.button
                        key={id}
                        disabled={taken}
                        onClick={() => setPicked(sel ? null : id)}
                        whileHover={taken ? undefined : { scale: 1.18, y: -3 }}
                        whileTap={{ scale: 0.92 }}
                        animate={sel ? { y: [0, -6, 0] } : {}}
                        className={cn(
                          'grid size-10 place-items-center rounded-xl border transition-colors sm:size-12',
                          taken && 'cursor-not-allowed border-transparent bg-muted text-muted-foreground/40',
                          !taken && !sel && 'bg-background hover:border-primary hover:text-primary',
                          sel && 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/40'
                        )}
                        aria-label={`Seat ${id}`}
                      >
                        <ChairIcon weight={sel ? 'fill' : 'regular'} className="size-5" />
                      </motion.button>
                    )
                  })}
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><i className="size-3 rounded border bg-background" /> Free</span>
                <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-muted" /> Taken</span>
                <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-primary" /> You</span>
              </div>
              <motion.span key={label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
                {label}
              </motion.span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* -------------------------------- FEATURES ------------------------------- */
function Features() {
  const f = [
    { icon: LightningIcon, t: 'Clash-proof booking', d: 'Serializable transactions plus a Postgres exclusion constraint.', span: 'md:col-span-2' },
    { icon: BuildingsIcon, t: '3D campus map', d: 'Buildings, floors, rooms. Explore like a map.', span: '' },
    { icon: WrenchIcon, t: 'Maintenance tracking', d: 'Report with photos, assign, resolve, verify.', span: '' },
    { icon: BellRingingIcon, t: 'Real-time alerts', d: 'Room changes reach faculty the moment they happen.', span: '' },
    { icon: ShieldCheckIcon, t: 'Role-based access', d: 'Students, reps, faculty, staff and admins each see what they need.', span: 'md:col-span-2' },
  ]
  return (
    <section id="features" className="border-t bg-muted/30 py-28">
      <div className="mx-auto max-w-7xl px-5">
        <Head eyebrow="Features" title="Everything a campus needs, nothing it doesn’t." />
        <div className="grid gap-5 md:grid-cols-3">
          {f.map((x, i) => (
            <Reveal key={x.t} delay={i * 0.07} className={x.span}>
              <motion.div
                whileHover={{ y: -6 }}
                className="group h-full rounded-3xl border bg-card p-7 transition-shadow hover:shadow-xl hover:shadow-primary/10"
              >
                <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-all group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                  <x.icon weight="duotone" className="size-6" />
                </span>
                <h3 className="text-lg font-semibold">{x.t}</h3>
                <p className="mt-1.5 text-muted-foreground">{x.d}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------- ROLES -------------------------------- */
function Roles() {
  const r = [
    { icon: GraduationCapIcon, t: 'Students', d: 'Explore the campus, find a bench, track your classes.' },
    { icon: UsersThreeIcon, t: 'Class reps', d: 'Book rooms for your class and report issues in seconds.' },
    { icon: ChalkboardTeacherIcon, t: 'Faculty', d: 'See where every class sits today, updated live.' },
    { icon: ShieldCheckIcon, t: 'Admins', d: 'Oversee bookings, assign work, block rooms.' },
  ]
  return (
    <section id="roles" className="mx-auto max-w-7xl px-5 py-28">
      <Head eyebrow="Built for everyone" title="One platform. Four perspectives." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {r.map((x, i) => (
          <Reveal key={x.t} delay={i * 0.08}>
            <div className="h-full rounded-3xl border bg-card p-6 text-center transition-all hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10">
              <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-gradient-to-br from-primary/20 to-fuchsia-500/20 text-primary">
                <x.icon weight="duotone" className="size-7" />
              </span>
              <h3 className="font-semibold">{x.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{x.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ----------------------------------- CTA --------------------------------- */
function CTA() {
  return (
    <section className="px-5 pb-28">
      <Reveal>
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-primary px-8 py-16 text-center text-primary-foreground">
          <div className="absolute -top-20 -left-20 size-72 animate-blob rounded-full bg-white/20 blur-3xl" />
          <div className="absolute -right-16 -bottom-24 size-72 animate-blob rounded-full bg-fuchsia-400/40 blur-3xl [animation-delay:-6s]" />
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-5xl">Your next class, already sorted.</h2>
          <p className="relative mx-auto mt-4 max-w-lg text-lg opacity-85">Create an account in under a minute.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className={cn(buttonVariants({ size: 'lg' }), 'bg-white text-primary shadow-xl hover:bg-white/90')}>
              Get started <ArrowRightIcon weight="bold" />
            </Link>
            <Link to="/login" className={cn(buttonVariants({ size: 'lg', variant: 'ghost' }), 'text-primary-foreground hover:bg-white/15 hover:text-primary-foreground')}>
              I have an account
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <Hero />
      <Stats />
      <Campus />
      <How />
      <Seats />
      <Features />
      <Roles />
      <CTA />
      <Footer />
    </div>
  )
}