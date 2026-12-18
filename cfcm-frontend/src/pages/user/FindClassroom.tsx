import { lazy, Suspense, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { timetableToday } from '@/api/timetable'
import { availableClassrooms } from '@/api/classrooms'
import { listBuildings } from '@/api/buildings'
import { cancelBooking, createBooking } from '@/api/bookings'
import { errorMessage } from '@/lib/utils'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'

const MiniRoom = lazy(() => import('@/components/marketing/MiniRoom'))
const selectCls = 'h-9 border bg-background px-3 font-mono text-xs'

export default function FindClassroom() {
  const qc = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [buildingId, setBuildingId] = useState('')
  const [peek, setPeek] = useState<string | null>(null)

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
    ['timetableToday', 'availableRooms', 'facultyToday', 'notifications'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))

  const book = useMutation({
    mutationFn: (classroomId: string) => createBooking({ timetableEntryId: selected!.id, classroomId }),
    onSuccess: () => { toast.success('Room booked. Faculty has been notified.'); setSelectedId(null); refresh() },
    onError: (e) => { toast.error(errorMessage(e)); refresh() },
  })

  const cancel = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => { toast.success('Booking cancelled. Faculty has been notified.'); refresh() },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const periodName = (n: number | null, start: string) => (n ? `Period ${n}` : start)
  const list = rooms.data ?? []
  const peekRoom = list.find((r) => r.id === peek) ?? list[0]
  const peekRows = peekRoom ? Math.min(8, Math.max(3, Math.ceil(peekRoom.capacity / 12))) : 5

  return (
    <>
      <PageHeader title="Find a Classroom" description={today.data ? `Today's periods · ${today.data.date}` : "Today's periods"} />

      {windowInfo && !windowInfo.isOpen && (
        <div className="mb-4 border p-3 font-mono text-xs uppercase">
          Booking is open {windowInfo.start} to {windowInfo.end}. Come back inside that window.
        </div>
      )}
      {today.isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {today.isError && <p className="text-sm text-destructive">{errorMessage(today.error)}</p>}
      {today.data && entries.length === 0 && (
        <div className="border border-dashed p-10 text-center text-sm text-muted-foreground">No periods scheduled for today.</div>
      )}

      <div className="grid gap-px border bg-border md:grid-cols-2">
        {entries.map((e) => {
          const isSel = e.id === selectedId
          return (
            <div key={e.id} className={`bg-background p-5 transition-colors ${isSel ? 'bg-muted' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-sm font-bold uppercase">{e.subject}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{periodName(e.periodNumber, e.startTime)} · {e.startTime}-{e.endTime}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{e.facultyUser?.name ?? e.faculty ?? 'Faculty not assigned'}</p>
                </div>
                {e.booking ? (
                  <Button size="sm" variant="outline" disabled={cancel.isPending} onClick={() => cancel.mutate(e.booking!.id)}>Cancel</Button>
                ) : (
                  <Button size="sm" variant={isSel ? 'secondary' : 'default'} disabled={!windowInfo?.isOpen} onClick={() => setSelectedId(isSel ? null : e.id)}>
                    {isSel ? 'Close' : 'Pick a room'}
                  </Button>
                )}
              </div>
              {e.booking && (
                <p className="mt-3 bg-foreground px-2 py-1 font-mono text-[11px] tracking-wider text-background uppercase">
                  Booked: Room {e.booking.classroom.name} · {e.booking.classroom.building.name}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {selected && (
        <div className="mt-6 border">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
            <div>
              <p className="font-heading text-sm font-bold uppercase">Free rooms · {selected.subject} ({selected.startTime}-{selected.endTime})</p>
              <p className="font-mono text-[11px] text-muted-foreground">
                {selected.expectedStrength ? `Needs ${selected.expectedStrength}+ seats. ` : ''}Hover a room to preview it in 3D.
              </p>
            </div>
            <select className={selectCls} value={buildingId} onChange={(e) => setBuildingId(e.target.value)}>
              <option value="">All buildings</option>
              {(buildings.data ?? []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          {rooms.isLoading && <p className="p-4 text-sm text-muted-foreground">Searching...</p>}
          {rooms.isError && <p className="p-4 text-sm text-destructive">{errorMessage(rooms.error)}</p>}
          {rooms.data && list.length === 0 && <p className="p-4 text-sm text-muted-foreground">No free rooms match this period. Try another building.</p>}

          {list.length > 0 && (
            <div className="grid lg:grid-cols-[1fr_360px]">
              <div className="divide-y">
                {list.map((r, i) => (
                  <div key={r.id} onMouseEnter={() => setPeek(r.id)} className={`flex items-center justify-between gap-3 p-4 transition-colors ${peekRoom?.id === r.id ? 'bg-muted' : ''}`}>
                    <div>
                      <p className="font-heading text-sm font-bold uppercase">
                        Room {r.name}{i === 0 && <span className="ml-2 bg-foreground px-1.5 py-0.5 font-mono text-[9px] text-background">BEST FIT</span>}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">{r.building.name} · Floor {r.floor} · {r.capacity} seats</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{r.facilities.map((f) => f.name).join(', ')}</p>
                    </div>
                    <Button size="sm" disabled={book.isPending} onClick={() => book.mutate(r.id)}>Book</Button>
                  </div>
                ))}
              </div>
              <div className="relative h-72 border-t bg-background lg:h-auto lg:min-h-80 lg:border-t-0 lg:border-l">
                {peekRoom && (
                  <Suspense fallback={null}>
                    <MiniRoom key={peekRoom.id} rows={peekRows} cols={6} className="absolute inset-0" />
                  </Suspense>
                )}
                {peekRoom && (
                  <p className="pointer-events-none absolute bottom-3 left-3 border bg-background/80 px-2 py-1 font-mono text-[10px] tracking-wider uppercase backdrop-blur">
                    Room {peekRoom.name} · {peekRoom.capacity} seats
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}