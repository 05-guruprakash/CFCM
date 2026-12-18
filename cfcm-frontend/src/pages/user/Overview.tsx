import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { mockApi } from '@/api/mock'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function UserOverview() {
  const { user } = useAuth()
  const { data: bookings = [] } = useQuery({ queryKey: ['myBookings', user?.name], queryFn: () => mockApi.myBookings(user!.name) })
  const { data: issues = [] } = useQuery({ queryKey: ['myIssues', user?.name], queryFn: () => mockApi.myIssues(user!.name) })
  const { data: notes = [] } = useQuery({ queryKey: ['notifications'], queryFn: mockApi.notifications })

  const upcoming = bookings.filter((b) => b.status === 'CONFIRMED')
  const openIssues = issues.filter((i) => !['VERIFIED', 'REJECTED'].includes(i.status))
  const unread = notes.filter((n) => !n.read).length

  return (
    <>
      <PageHeader title={`Hi, ${user?.name}`} description="Your campus at a glance">
        <Button asChild={false} onClick={() => (location.href = '/app/classrooms')}>Find a classroom</Button>
      </PageHeader>

      <div className="grid grid-cols-3 gap-3">
        {[['Upcoming bookings', upcoming.length], ['Open reports', openIssues.length], ['Unread notifications', unread]].map(([l, v]) => (
          <Card key={l as string}>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">{l}</p>
              <p className="text-2xl font-semibold">{v}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Upcoming bookings</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {upcoming.length === 0 && <p className="text-muted-foreground">Nothing booked.</p>}
            {upcoming.slice(0, 4).map((b) => (
              <div key={b.id} className="flex justify-between">
                <span>{b.room} · {b.period}</span>
                <span className="text-muted-foreground">{b.date}</span>
              </div>
            ))}
            <Link to="/app/bookings" className="text-xs text-muted-foreground underline">View all</Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Recent reports</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {issues.length === 0 && <p className="text-muted-foreground">No reports yet.</p>}
            {issues.slice(0, 4).map((i) => (
              <div key={i.id} className="flex items-center justify-between">
                <span>{i.title}</span>
                <StatusBadge value={i.status} />
              </div>
            ))}
            <Link to="/app/reports" className="text-xs text-muted-foreground underline">View all</Link>
          </CardContent>
        </Card>
      </div>
    </>
  )
}