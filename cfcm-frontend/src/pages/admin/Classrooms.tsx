import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function Classrooms() {
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [building, setBuilding] = useState('')
  const { data: rooms = [] } = useQuery({ queryKey: ['classrooms'], queryFn: mockApi.classrooms })
  const { data: buildings = [] } = useQuery({ queryKey: ['buildings'], queryFn: mockApi.buildings })

  const toggle = useMutation({
    mutationFn: mockApi.toggleBlock,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['classrooms'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Room updated')
    },
  })

  const list = rooms.filter(
    (r) => r.name.toLowerCase().includes(q.toLowerCase()) && (!building || r.building === building)
  )

  return (
    <>
      <PageHeader title="Classrooms" description="Rooms, labs and booking restrictions" />
      <div className="mb-4 flex gap-2">
        <Input placeholder="Search room..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <select className="rounded-md border bg-background px-3 text-sm" value={building} onChange={(e) => setBuilding(e.target.value)}>
          <option value="">All buildings</option>
          {buildings.map((b) => <option key={b.id}>{b.name}</option>)}
        </select>
      </div>
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room</TableHead><TableHead>Building</TableHead><TableHead>Floor</TableHead>
              <TableHead>Capacity</TableHead><TableHead>Facilities</TableHead><TableHead>Status</TableHead><TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.name}</TableCell>
                <TableCell>{r.building}</TableCell>
                <TableCell>{r.floor}</TableCell>
                <TableCell>{r.capacity}</TableCell>
                <TableCell className="text-muted-foreground">{r.facilities.join(', ')}</TableCell>
                <TableCell><StatusBadge value={r.blocked ? 'BLOCKED' : 'AVAILABLE'} /></TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" onClick={() => toggle.mutate(r.id)}>
                    {r.blocked ? 'Unblock' : 'Block'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
