import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mockApi } from '@/api/mock'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function MyReservations() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['myBookings', user?.name], queryFn: () => mockApi.myBookings(user!.name) })

  const cancel = useMutation({
    mutationFn: mockApi.cancelBooking,
    onSuccess: () => {
      ;['myBookings', 'bookings', 'search', 'stats'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      toast.success('Booking cancelled')
    },
  })

  return (
    <>
      <PageHeader title="My Bookings" description="Upcoming and past reservations" />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : data.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">No bookings yet.</div>
      ) : (
        <div className="rounded-lg border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room</TableHead><TableHead>Building</TableHead><TableHead>Date</TableHead>
                <TableHead>Period</TableHead><TableHead>Status</TableHead><TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.room}</TableCell>
                  <TableCell>{b.building}</TableCell>
                  <TableCell>{b.date}</TableCell>
                  <TableCell>{b.period}</TableCell>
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
      )}
    </>
  )
}
