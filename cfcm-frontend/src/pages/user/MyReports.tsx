import { useQuery } from '@tanstack/react-query'
import { mockApi } from '@/api/mock'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function MyReports() {
  const { user } = useAuth()
  const { data = [], isLoading } = useQuery({ queryKey: ['myIssues', user?.name], queryFn: () => mockApi.myIssues(user!.name) })

  return (
    <>
      <PageHeader title="My Reports" description="Track your reported issues" />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : data.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">You haven't reported anything yet.</div>
      ) : (
        <div className="rounded-lg border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead><TableHead>Issue</TableHead><TableHead>Location</TableHead>
                <TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Assigned to</TableHead><TableHead>Photos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="text-muted-foreground">{i.id}</TableCell>
                  <TableCell>
                    <div className="font-medium">{i.title}</div>
                    <div className="text-xs text-muted-foreground">{i.category} · {i.createdAt}</div>
                  </TableCell>
                  <TableCell>{i.room}, {i.building}</TableCell>
                  <TableCell><StatusBadge value={i.priority} /></TableCell>
                  <TableCell><StatusBadge value={i.status} /></TableCell>
                  <TableCell>{i.assignedTo ?? '-'}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {(i.images ?? []).map((u) => (
                        <a key={u} href={u} target="_blank" rel="noreferrer">
                          <img src={u} alt="" className="size-8 rounded border object-cover" />
                        </a>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  )
}
