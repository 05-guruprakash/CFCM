import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { timetableToday } from '@/api/timetable'
import { availableClassrooms } from '@/api/classrooms'
import { listBuildings } from '@/api/buildings'
import { cancelBooking, createBooking } from '@/api/bookings'
import { errorMessage } from '@/lib/utils'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const selectCls = 'h-9 rounded-md border bg-background px-3 text-sm'

export default function FindClassroom() {
  const qc = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [buildingId, setBuildingId] = useState('')

  const today = useQuery({ queryKey: ['timetableToday'], queryFn: timetableToday })
  const buildings = useQuery({ queryKey: ['buildingsApi'], queryFn: listBuildings })

  const entries = today.data?.entries ?? []
  const windowInfo = today.data?.bookingWindow
  const selected = entries.find((e) => e.id === selectedId && !e.booking)

  const rooms = useQuery({
    queryKey: ['availableRooms', selected?.id, buildingId],
    enabled: !!selected && !!windowInfo?.isOpen,
    queryFn: () =>
      availableClassrooms({
        startTime: selected!.startTime,
        endTime: selected!.endTime,
        minCapacity: selected!.expectedStrength ?? undefined,
        buildingId: buildingId || undefined,
      }),
  })

  const refresh = () =>
    ['timetableToday', 'availableRooms', 'facultyToday', 'notifications'].forEach((k) =>
      qc.invalidateQueries({ queryKey: [k] }),
    )

  const book = useMutation({
    mutationFn: (classroomId: string) => createBooking({ timetableEntryId: selected!.id, classroomId }),
    onSuccess: () => {
      toast.success('Room booked. Faculty has been notified.')
      setSelectedId(null)
      refresh()
    },
    onError: (e) => {
      toast.error(errorMessage(e))
      refresh() // room list may be stale after a conflict
    },
  })

  const cancel = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => {
      toast.success('Booking cancelled. Faculty has been notified.')
      refresh()
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const periodName = (n: number | null, start: string) => (n ? `Period ${n}` : start)

  return (
    <>
      <PageHeader
        title="Find a Classroom"
        description={today.data ? `Today's periods · ${today.data.date}` : "Today's periods"}
      />

      {windowInfo && !windowInfo.isOpen && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Booking is open from {windowInfo.start} to {windowInfo.end}. Come back inside that window.
        </div>
      )}

      {today.isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {today.isError && <p className="text-sm text-destructive">{errorMessage(today.error)}</p>}
      {today.data && entries.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No periods scheduled for today.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {entries.map((e) => {
          const isSelected = e.id === selectedId
          return (
            <Card key={e.id} className={isSelected ? 'ring-2 ring-foreground' : ''}>
              <CardContent className="space-y-2 pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{e.subject}</p>
                    <p className="text-sm text-muted-foreground">
                      {periodName(e.periodNumber, e.startTime)} · {e.startTime}-{e.endTime}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {e.facultyUser?.name ?? e.faculty ?? 'Faculty not assigned'}
                    </p>
                  </div>
                  {e.booking ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={cancel.isPending}
                      onClick={() => cancel.mutate(e.booking!.id)}
                    >
                      Cancel
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant={isSelected ? 'secondary' : 'default'}
                      disabled={!windowInfo?.isOpen}
                      onClick={() => setSelectedId(isSelected ? null : e.id)}
                    >
                      {isSelected ? 'Close' : 'Pick a room'}
                    </Button>
                  )}
                </div>
                {e.booking && (
                  <p className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                    Booked: Room {e.booking.classroom.name} · {e.booking.classroom.building.name}
                  </p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {selected && (
        <Card className="mt-6">
          <CardContent className="space-y-4 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">
                  Free rooms for {selected.subject} ({selected.startTime}-{selected.endTime})
                </p>
                <p className="text-xs text-muted-foreground">
                  {selected.expectedStrength ? `Needs at least ${selected.expectedStrength} seats. ` : ''}
                  Smallest suitable room first.
                </p>
              </div>
              <select className={selectCls} value={buildingId} onChange={(e) => setBuildingId(e.target.value)}>
                <option value="">All buildings</option>
                {(buildings.data ?? []).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            {rooms.isLoading && <p className="text-sm text-muted-foreground">Searching...</p>}
            {rooms.isError && <p className="text-sm text-destructive">{errorMessage(rooms.error)}</p>}
            {rooms.data && rooms.data.length === 0 && (
              <p className="text-sm text-muted-foreground">No free rooms match this period. Try another building.</p>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {(rooms.data ?? []).map((r, i) => (
                <div key={r.id} className="flex items-start justify-between gap-3 rounded-lg border p-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">Room {r.name}</p>
                      {i === 0 && (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                          Best fit
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {r.building.name} · Floor {r.floor} · {r.capacity} seats
                    </p>
                    <p className="text-xs text-muted-foreground">{r.facilities.map((f) => f.name).join(', ')}</p>
                  </div>
                  <Button size="sm" disabled={book.isPending} onClick={() => book.mutate(r.id)}>
                    Book
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  )
}
