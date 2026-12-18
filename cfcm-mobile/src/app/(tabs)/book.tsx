/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react'
import { Alert } from 'react-native'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { availableClassrooms, cancelBooking, createBooking, errMsg, listBuildings, myBookings, timetableToday } from '../../src/api'
import { Btn, Card, Chip, Err, H, Row, Screen, Tx } from '../../src/ui'

export default function Book() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'today' | 'mine'>('today')
  const [sel, setSel] = useState<string | null>(null)
  const [bid, setBid] = useState('')

  const today = useQuery({ queryKey: ['timetableToday'], queryFn: timetableToday })
  const bld = useQuery({ queryKey: ['buildings'], queryFn: listBuildings })
  const entries = today.data?.entries ?? []
  const win = today.data?.bookingWindow
  const selected = entries.find((e) => e.id === sel && !e.booking)

  const rooms = useQuery({
    queryKey: ['availableRooms', selected?.id, bid],
    enabled: !!selected && !!win?.isOpen,
    queryFn: () => availableClassrooms({ startTime: selected!.startTime, endTime: selected!.endTime, minCapacity: selected!.expectedStrength ?? undefined, buildingId: bid || undefined }),
  })
  const mine = useQuery({ queryKey: ['myBookings'], queryFn: myBookings, enabled: tab === 'mine' })

  const refresh = () => ['timetableToday', 'availableRooms', 'myBookings', 'notifications'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
  const book = useMutation({
    mutationFn: (classroomId: string) => createBooking({ timetableEntryId: selected!.id, classroomId }),
    onSuccess: () => { Alert.alert('Room booked', 'Faculty has been notified.'); setSel(null); refresh() },
    onError: (e) => { Alert.alert('Booking failed', errMsg(e)); refresh() },
  })
  const cancel = useMutation({ mutationFn: cancelBooking, onSuccess: refresh, onError: (e) => Alert.alert('Error', errMsg(e)) })
  const askCancel = (id: string) => Alert.alert('Cancel booking?', 'Faculty will be notified.', [{ text: 'Keep' }, { text: 'Cancel it', style: 'destructive', onPress: () => cancel.mutate(id) }])

  return (
    <Screen onRefresh={refresh} refreshing={today.isFetching}>
      <H>Book a room</H>
      <Row><Chip label="Today" on={tab === 'today'} onPress={() => setTab('today')} /><Chip label="My bookings" on={tab === 'mine'} onPress={() => setTab('mine')} /></Row>

      {tab === 'today' && (
        <>
          {win && !win.isOpen && <Card><Tx small>Booking is open {win.start} to {win.end}. Come back inside that window.</Tx></Card>}
          {today.isError && <Err e={today.error} />}
          {today.data && entries.length === 0 && <Tx dim>No periods scheduled for today.</Tx>}
          {entries.map((e) => (
            <Card key={e.id} on={e.id === sel}>
              <Tx bold>{e.subject}</Tx>
              <Tx small dim>{e.periodNumber ? `Period ${e.periodNumber} · ` : ''}{e.startTime}-{e.endTime} · {e.facultyUser?.name ?? e.faculty ?? 'Faculty not assigned'}</Tx>
              {e.booking ? (
                <>
                  <Tx small>Booked: Room {e.booking.classroom.name} · {e.booking.classroom.building.name}</Tx>
                  <Btn small outline title="Cancel" onPress={() => askCancel(e.booking!.id)} />
                </>
              ) : (
                <Btn small title={e.id === sel ? 'Close' : 'Pick a room'} disabled={!win?.isOpen} onPress={() => setSel(e.id === sel ? null : e.id)} />
              )}
            </Card>
          ))}

          {selected && (
            <>
              <Tx small dim>FREE ROOMS{selected.expectedStrength ? ` · NEEDS ${selected.expectedStrength}+ SEATS` : ''}</Tx>
              <Row>
                <Chip label="All" on={!bid} onPress={() => setBid('')} />
                {(bld.data ?? []).map((b) => <Chip key={b.id} label={b.name} on={bid === b.id} onPress={() => setBid(b.id)} />)}
              </Row>
              {rooms.isLoading && <Tx dim>Searching...</Tx>}
              {rooms.isError && <Err e={rooms.error} />}
              {rooms.data?.length === 0 && <Tx dim>No free rooms match. Try another building.</Tx>}
              {(rooms.data ?? []).map((r, i) => (
                <Card key={r.id}>
                  <Tx bold>Room {r.name}{i === 0 ? '  · BEST FIT' : ''}</Tx>
                  <Tx small dim>{r.building.name} · Floor {r.floor} · {r.capacity} seats</Tx>
                  <Tx small dim>{r.facilities.map((f) => f.name).join(', ')}</Tx>
                  <Btn small title="Book" disabled={book.isPending} onPress={() => book.mutate(r.id)} />
                </Card>
              ))}
            </>
          )}
        </>
      )}

      {tab === 'mine' && (
        <>
          {mine.isError && <Err e={mine.error} />}
          {mine.data?.length === 0 && <Tx dim>No bookings yet.</Tx>}
          {(mine.data ?? []).map((b) => (
            <Card key={b.id}>
              <Tx bold>Room {b.classroom.name} · {b.classroom.building.name}</Tx>
              <Tx small dim>{String(b.date).slice(0, 10)} · {b.status}</Tx>
              {b.status === 'CONFIRMED' && <Btn small outline title="Cancel" onPress={() => askCancel(b.id)} />}
            </Card>
          ))}
        </>
      )}
    </Screen>
  )
}
