import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { mockApi } from '@/api/mock'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function UserOverview() {
  const { user } = useAuth()
  const { data: bookings = [] } = useQuery({ queryKey: ['myBookings', user?.name], queryFn: () => mockApi.myBookings(user!.name) })
  const { data: issues = [] } = useQuery({ queryKey: ['myIssues', user?.name], queryFn: () => mockApi.myIssues(user!.name) })
  const { data: notes = [] } = useQuery({ queryKey: ['notifications'], queryFn: mockApi.notifications })

  const upcoming = bookings.filter((b) => b.status === 'CONFIRMED')
  const openIssues = issues.filter((i) => !['VERIFIED', 'REJECTED'].includes(i.status))
  const unread = notes.filter((n) => !n.read).length

  const stats = [
    ['Upcoming bookings', upcoming.length],
    ['Open reports', openIssues.length],
    ['Unread notifications', unread],
  ] as const

  return (
    <>
      <PageHeader title={`Hi, ${user?.name.split(' ')[0]}`} description="Your campus at a glance">
        <div className="flex gap-2">
          <Link to="/app/campus" className={buttonVariants({ variant: 'outline' })}>Explore 3D</Link>
          <Link to="/app/classrooms" className={buttonVariants()}>Find a classroom</Link>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(([l, v], i) => (
          <motion.div key={l} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.5 }}>
            <Card className="transition-shadow hover:shadow-lg hover:shadow-primary/10">
              <CardContent>
                <p className="text-sm text-muted-foreground">{l}</p>
                <p className="mt-1 text-4xl font-semibold tracking-tight">{v}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Upcoming bookings</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {upcoming.length === 0 && <p className="text-muted-foreground">Nothing booked.</p>}
            {upcoming.slice(0, 4).map((b) => (
              <div key={b.id} className="flex justify-between rounded-xl bg-muted/50 px-3 py-2">
                <span>{b.room} · {b.period}</span>
                <span className="text-muted-foreground">{b.date}</span>
              </div>
            ))}
            <Link to="/app/bookings" className="text-xs text-primary hover:underline">View all</Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent reports</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {issues.length === 0 && <p className="text-muted-foreground">No reports yet.</p>}
            {issues.slice(0, 4).map((i) => (
              <div key={i.id} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">
                <span className="truncate pr-2">{i.title}</span>
                <StatusBadge value={i.status} />
              </div>
            ))}
            <Link to="/app/reports" className="text-xs text-primary hover:underline">View all</Link>
          </CardContent>
        </Card>
      </div>
    </>
  )
}