import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function Reservations() {
  const qc = useQueryClient()
  const { data = [] } = useQuery({ queryKey: ['bookings'], queryFn: mockApi.bookings })
  const cancel = useMutation({
    mutationFn: mockApi.cancelBooking,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Booking cancelled')
    },
  })

  return (
    <>
      <PageHeader title="Bookings" description="All classroom reservations" />
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room</TableHead><TableHead>Building</TableHead><TableHead>Date</TableHead>
              <TableHead>Period</TableHead><TableHead>Booked by</TableHead><TableHead>Status</TableHead><TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-medium">{b.room}</TableCell>
                <TableCell>{b.building}</TableCell>
                <TableCell>{b.date}</TableCell>
                <TableCell>{b.period}</TableCell>
                <TableCell>{b.bookedBy}</TableCell>
                <TableCell><StatusBadge value={b.status} /></TableCell>
                <TableCell className="text-right">
                  {b.status === 'CONFIRMED' && (
                    <Button size="sm" variant="outline" onClick={() => cancel.mutate(b.id)}>Cancel</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
