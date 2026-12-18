/* eslint-disable @typescript-eslint/no-explicit-any */
import { Pressable, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../src/auth'
import { adminOverview, facultyToday, notifications, staffTasks, timetableToday } from '../../src/api'
import { Btn, Card, H, Row, Screen, Tx } from '../../src/ui'

export default function Home() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const role = user?.role
  const go = (p: string) => router.push(p as any)

  const notes = useQuery({ queryKey: ['notifications'], queryFn: notifications, refetchInterval: 60_000 })
  const unread = (notes.data ?? []).filter((n: any) => !n.readAt).length
  const today = useQuery({ queryKey: ['timetableToday'], queryFn: timetableToday, enabled: role === 'REPRESENTATIVE' })
  const fac = useQuery({ queryKey: ['facultyToday'], queryFn: facultyToday, enabled: role === 'FACULTY' })
  const tasks = useQuery({ queryKey: ['staffTasks', false], queryFn: () => staffTasks(false), enabled: role === 'STAFF' })
  const ov = useQuery({ queryKey: ['adminOverview'], queryFn: adminOverview, enabled: role === 'ADMIN' })

  const links: { t: string; i: any; to: string; roles?: string[] }[] = [
    { t: 'Book a room', i: 'calendar-outline', to: '/(tabs)/book', roles: ['REPRESENTATIVE'] },
    { t: 'Report issue', i: 'construct-outline', to: '/(tabs)/report', roles: ['REPRESENTATIVE'] },
    { t: 'My tasks', i: 'clipboard-outline', to: '/(tabs)/tasks', roles: ['STAFF'] },
    { t: '3D campus', i: 'cube-outline', to: '/(tabs)/explore' },
    { t: 'Assistant', i: 'sparkles-outline', to: '/(tabs)/assistant' },
  ]

  return (
    <Screen onRefresh={() => { notes.refetch(); today.refetch(); fac.refetch(); tasks.refetch(); ov.refetch() }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <H>Hello, {user?.name?.split(' ')[0]}</H>
          <Tx dim small>{role}</Tx>
        </View>
        <Pressable onPress={() => go('/(tabs)/alerts')} style={{ padding: 8 }}>
          <Ionicons name="notifications-outline" size={24} color="#fff" />
          {unread > 0 && <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: '#fff', minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}><Tx small style={{ color: '#000' }}>{unread}</Tx></View>}
        </Pressable>
      </View>

      <Row>
        {links.filter((l) => !l.roles || l.roles.includes(role ?? '')).map((l) => (
          <Pressable key={l.t} onPress={() => go(l.to)} style={{ width: '48%', borderWidth: 1, borderColor: '#262626', padding: 16, gap: 10, backgroundColor: '#0d0d0d' }}>
            <Ionicons name={l.i} size={22} color="#fff" />
            <Tx small>{l.t.toUpperCase()}</Tx>
          </Pressable>
        ))}
      </Row>

      {role === 'REPRESENTATIVE' && today.data && (
        <Card>
          <Tx small dim>TODAY</Tx>
          <Tx bold>{today.data.entries.length} periods, {today.data.entries.filter((e) => e.booking).length} booked</Tx>
          <Tx small dim>Booking window {today.data.bookingWindow.start} to {today.data.bookingWindow.end} ({today.data.bookingWindow.isOpen ? 'open' : 'closed'})</Tx>
        </Card>
      )}
      {role === 'FACULTY' && (fac.data?.entries ?? []).map((e: any) => (
        <Card key={e.id}>
          <Tx bold>{e.subject}</Tx>
          <Tx small dim>{e.periodNumber ? `Period ${e.periodNumber} · ` : ''}{e.startTime}-{e.endTime} · {e.classGroup?.name}</Tx>
          <Tx small>{e.booking ? `Room ${e.booking.classroom.name} · ${e.booking.classroom.building.name}` : 'Room not booked yet'}</Tx>
        </Card>
      ))}
      {role === 'STAFF' && <Card><Tx small dim>OPEN TASKS</Tx><Tx bold>{(tasks.data ?? []).length}</Tx></Card>}
      {role === 'ADMIN' && ov.data && (
        <Row>
          {Object.entries(ov.data).filter(([, v]) => typeof v === 'number').map(([k, v]) => (
            <View key={k} style={{ width: '48%' }}><Card><Tx small dim>{k.replace(/([A-Z])/g, ' $1').toUpperCase()}</Tx><Tx bold>{String(v)}</Tx></Card></View>
          ))}
        </Row>
      )}
      {role === 'ADMIN' && <Tx small dim>User, building and issue management is on the web dashboard.</Tx>}

      <View style={{ height: 12 }} />
      <Btn title="Sign out" outline onPress={signOut} />
    </Screen>
  )
}
