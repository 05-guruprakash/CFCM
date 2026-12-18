import { useQuery } from '@tanstack/react-query'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'

export default function Workforce() {
  const { data: staff = [], isLoading } = useQuery({ queryKey: ['staff'], queryFn: mockApi.staff })
  const { data: issues = [] } = useQuery({ queryKey: ['issues'], queryFn: mockApi.issues })
  const max = Math.max(1, ...staff.map((s) => s.activeTasks))

  return (
    <>
      <PageHeader title="Workforce" description="Maintenance staff and their current load" />
      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {!isLoading && staff.length === 0 && <div className="border border-dashed p-10 text-center font-mono text-xs tracking-widest text-muted-foreground uppercase">No staff accounts yet.</div>}
      <div className="grid gap-px border bg-border md:grid-cols-2 lg:grid-cols-3">
        {staff.map((s) => {
          const mine = issues.filter((i) => i.assignedTo === s.name && !['VERIFIED', 'REJECTED'].includes(i.status))
          return (
            <div key={s.id} className="space-y-4 bg-background p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center bg-foreground font-heading text-sm font-bold text-background">{s.name.slice(0, 1).toUpperCase()}</span>
                <div><p className="font-heading text-sm font-bold uppercase">{s.name}</p><p className="font-mono text-[11px] text-muted-foreground">{s.activeTasks} active</p></div>
              </div>
              <div className="h-1 bg-muted"><div className="h-full bg-foreground transition-all" style={{ width: `${(s.activeTasks / max) * 100}%` }} /></div>
              <div className="space-y-2">
                {mine.length === 0 && <p className="text-xs text-muted-foreground">Nothing assigned.</p>}
                {mine.slice(0, 4).map((i) => (
                  <div key={i.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{i.title}</span><StatusBadge value={i.status} />
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}