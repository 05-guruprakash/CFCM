import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function Maintenance() {
  const qc = useQueryClient()
  const { data: issues = [] } = useQuery({ queryKey: ['issues'], queryFn: mockApi.issues })
  const { data: staff = [] } = useQuery({ queryKey: ['staff'], queryFn: mockApi.staff })

  const done = () => {
    qc.invalidateQueries({ queryKey: ['issues'] })
    qc.invalidateQueries({ queryKey: ['stats'] })
    toast.success('Issue updated')
  }
  const assign = useMutation({ mutationFn: (v: { id: string; name: string }) => mockApi.assignIssue(v.id, v.name), onSuccess: done })
  const verify = useMutation({ mutationFn: (id: string) => mockApi.setIssueStatus(id, 'VERIFIED'), onSuccess: done })

  return (
    <>
      <PageHeader title="Maintenance" description="Review, assign and verify issues" />
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead><TableHead>Issue</TableHead><TableHead>Location</TableHead>
              <TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Assigned to</TableHead><TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.map((i) => {
              const suggested = staff.filter((s) => s.skills.includes(i.category)).sort((a, b) => a.activeTasks - b.activeTasks)
              return (
                <TableRow key={i.id}>
                  <TableCell className="text-muted-foreground">{i.id}</TableCell>
                  <TableCell>
                    <div className="font-medium">{i.title}</div>
                    <div className="text-xs text-muted-foreground">{i.category}</div>
                  </TableCell>
                  <TableCell>{i.room}, {i.building}</TableCell>
                  <TableCell><StatusBadge value={i.priority} /></TableCell>
                  <TableCell><StatusBadge value={i.status} /></TableCell>
                  <TableCell>
                    {i.status === 'REPORTED' ? (
                      <select
                        className="rounded-md border bg-background px-2 py-1 text-sm"
                        defaultValue=""
                        onChange={(e) => e.target.value && assign.mutate({ id: i.id, name: e.target.value })}
                      >
                        <option value="">Assign...</option>
                        {(suggested.length ? suggested : staff).map((s, idx) => (
                          <option key={s.id} value={s.name}>
                            {s.name} ({s.activeTasks} active){idx === 0 && suggested.length ? ' · suggested' : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      i.assignedTo ?? '-'
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {i.status === 'RESOLVED' && <Button size="sm" onClick={() => verify.mutate(i.id)}>Verify</Button>}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
