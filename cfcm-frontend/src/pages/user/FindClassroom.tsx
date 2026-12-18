import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mockApi, PERIODS } from '@/api/mock'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import type { Classroom } from '@/types'

const FACILITIES = ['Projector', 'AC', 'Whiteboard', 'Smart Board', 'Computers', 'Wi-Fi', 'Audio', 'Lab Equipment']
const today = () => new Date().toISOString().slice(0, 10)
const selectCls = 'h-9 w-full rounded-md border bg-background px-3 text-sm'

export default function FindClassroom() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const [date, setDate] = useState(today())
  const [period, setPeriod] = useState(PERIODS[0])
  const [capacity, setCapacity] = useState(0)
  const [building, setBuilding] = useState('')
  const [facilities, setFacilities] = useState<string[]>([])

  const { data: buildings = [] } = useQuery({ queryKey: ['buildings'], queryFn: mockApi.buildings })
  const filters = { date, period, capacity, building, facilities }
  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['search', filters],
    queryFn: () => mockApi.searchRooms(filters),
  })

  const book = useMutation({
    mutationFn: (r: Classroom) =>
      mockApi.createBooking({ room: r.name, building: r.building, date, period, bookedBy: user!.name }),
    onSuccess: () => {
      ;['search', 'bookings', 'myBookings', 'notifications', 'stats'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      toast.success('Booking confirmed')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const toggleFacility = (f: string) =>
    setFacilities((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))

  const firstFreeId = rooms.find((r) => r.free)?.id

  return (
    <>
      <PageHeader title="Find a Classroom" description="Search free rooms and book a period" />

      <Card className="mb-6">
        <CardContent className="space-y-4 pt-4">
          <div className="grid gap-3 md:grid-cols-4">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Period</Label>
              <select className={selectCls} value={period} onChange={(e) => setPeriod(e.target.value)}>
                {PERIODS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Min capacity</Label>
              <Input type="number" min={0} value={capacity} onChange={(e) => setCapacity(Number(e.target.value) || 0)} />
            </div>
            <div className="space-y-1.5">
              <Label>Building</Label>
              <select className={selectCls} value={building} onChange={(e) => setBuilding(e.target.value)}>
                <option value="">All buildings</option>
                {buildings.map((b) => <option key={b.id}>{b.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {FACILITIES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFacility(f)}
                className={`rounded-full border px-3 py-1 text-xs ${facilities.includes(f) ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {isLoading && <p className="text-sm text-muted-foreground">Searching...</p>}
      {!isLoading && rooms.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No rooms match these filters. Try lowering capacity or removing facilities.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {rooms.map((r) => (
          <Card key={r.id} className={r.free ? '' : 'opacity-60'}>
            <CardContent className="flex items-start justify-between gap-3 pt-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{r.name}</p>
                  {r.id === firstFreeId && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">Best fit</span>}
                </div>
                <p className="text-sm text-muted-foreground">
                  {r.building} · Floor {r.floor} · {r.capacity} seats
                </p>
                <p className="text-xs text-muted-foreground">{r.facilities.join(', ')}</p>
              </div>
              {r.free ? (
                <Button size="sm" disabled={book.isPending} onClick={() => book.mutate(r)}>Book</Button>
              ) : (
                <StatusBadge value={r.reason === 'Under maintenance' ? 'BLOCKED' : 'CANCELLED'} />
              )}
            </CardContent>
            {!r.free && <p className="px-6 pb-4 text-xs text-muted-foreground">{r.reason}</p>}
          </Card>
        ))}
      </div>
    </>
  )
}