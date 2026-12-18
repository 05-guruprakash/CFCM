import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'

function Chart({ title, data }: { title: string; data: { name: string; count: number }[] }) {
  return (
    <div className="border p-5">
      <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground uppercase">{title}</p>
      <div className="h-60">
        {data.length === 0 ? <p className="text-sm text-muted-foreground">No data yet.</p> : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" fontSize={10} stroke="var(--muted-foreground)" />
              <YAxis allowDecimals={false} fontSize={10} stroke="var(--muted-foreground)" />
              <Tooltip contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 0, fontSize: 12 }} cursor={{ fill: 'var(--muted)' }} />
              <Bar dataKey="count" fill="var(--foreground)" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

const tally = (xs: string[]) => Object.entries(xs.reduce<Record<string, number>>((a, x) => ((a[x || 'Unknown'] = (a[x || 'Unknown'] || 0) + 1), a), {})).map(([name, count]) => ({ name, count }))

export default function Analytics() {
  const stats = useQuery({ queryKey: ['stats'], queryFn: mockApi.stats })
  const issues = useQuery({ queryKey: ['issues'], queryFn: mockApi.issues })
  const bookings = useQuery({ queryKey: ['bookings'], queryFn: mockApi.bookings })
  const s = stats.data
  const kpis = s ? [['Rooms', s.classrooms], ['Available', s.available], ["Today's bookings", s.todaysBookings], ['Open issues', s.openIssues], ['Critical', s.critical]] : []

  return (
    <>
      <PageHeader title="Analytics" description="Usage and maintenance trends" />
      <div className="mb-6 grid grid-cols-2 gap-px border bg-border md:grid-cols-5">
        {kpis.map(([l, v]) => (
          <div key={l as string} className="bg-background p-5">
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">{l}</p>
            <p className="font-heading text-3xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="Issues by category" data={s?.byCategory ?? []} />
        <Chart title="Issues by priority" data={tally((issues.data ?? []).map((i) => i.priority))} />
        <Chart title="Bookings by building (today)" data={tally((bookings.data ?? []).map((b) => b.building))} />
        <Chart title="Issues by status" data={tally((issues.data ?? []).map((i) => i.status))} />
      </div>
    </>
  )
}