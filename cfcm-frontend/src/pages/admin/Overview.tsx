import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function Overview() {
  const { data } = useQuery({ queryKey: ['stats'], queryFn: mockApi.stats })
  if (!data) return <div className="text-sm text-muted-foreground">Loading...</div>

  const cards = [
    ['Buildings', data.buildings],
    ['Classrooms', data.classrooms],
    ['Available', data.available],
    ["Today's bookings", data.todaysBookings],
    ['Open issues', data.openIssues],
    ['Critical', data.critical],
    ['Pending assignment', data.pendingAssign],
  ]

  return (
    <>
      <PageHeader title="Overview" description="Campus at a glance" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <Card key={label as string}>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-2xl font-semibold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <CardHeader><CardTitle className="text-sm">Issues by category</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.byCategory}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis allowDecimals={false} fontSize={11} />
              <Tooltip />
              <Bar dataKey="count" fill="#334155" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </>
  )
}
