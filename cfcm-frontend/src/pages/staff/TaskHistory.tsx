import { useQuery } from '@tanstack/react-query'
import { staffTasks } from '@/api/staff'
import { errorMessage } from '@/lib/utils'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function TaskHistory() {
  const { data = [], isLoading, isError, error } = useQuery({ queryKey: ['staffTasks', 'history'], queryFn: () => staffTasks(true) })
  return (
    <>
      <PageHeader title="Task History" description="Resolved, verified and rejected work" />
      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {isError && <p className="text-sm text-destructive">{errorMessage(error)}</p>}
      {!isLoading && data.length === 0 ? (
        <div className="border border-dashed p-10 text-center font-mono text-xs tracking-widest text-muted-foreground uppercase">Nothing finished yet.</div>
      ) : (
        <div className="border">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Issue</TableHead><TableHead>Location</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Updated</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {data.map((t) => (
                <TableRow key={t.id}>
                  <TableCell><div className="font-medium">{t.title}</div><div className="text-xs text-muted-foreground">{t.category.replace('_', ' ')}</div></TableCell>
                  <TableCell>{t.classroom.name}, {t.classroom.building.name}</TableCell>
                  <TableCell><StatusBadge value={t.priority} /></TableCell>
                  <TableCell><StatusBadge value={t.status} /></TableCell>
                  <TableCell className="font-mono text-xs">{new Date(t.updatedAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  )
}