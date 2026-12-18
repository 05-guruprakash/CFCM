/* eslint-disable @typescript-eslint/no-explicit-any */
import { Pressable, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ionicons } from '@expo/vector-icons'
import { markAllRead, markRead, notifications } from '../../src/api'
import { Btn, Card, Err, H, Screen, Tx } from '../../src/ui'

export default function Alerts() {
  const qc = useQueryClient()
  const router = useRouter()
  const q = useQuery({ queryKey: ['notifications'], queryFn: notifications })
  const done = () => qc.invalidateQueries({ queryKey: ['notifications'] })
  const one = useMutation({ mutationFn: markRead, onSuccess: done })
  const all = useMutation({ mutationFn: markAllRead, onSuccess: done })
  return (
    <Screen onRefresh={() => q.refetch()} refreshing={q.isFetching}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color="#fff" /></Pressable>
        <H>Notifications</H>
      </View>
      <Btn small outline title="Mark all read" onPress={() => all.mutate()} />
      {q.isError && <Err e={q.error} />}
      {q.data?.length === 0 && <Tx dim>You are all caught up.</Tx>}
      {(q.data ?? []).map((n: any) => (
        <Pressable key={n.id} onPress={() => !n.readAt && one.mutate(n.id)}>
          <Card on={!n.readAt}>
            <Tx bold>{n.title}</Tx>
            <Tx small dim>{n.body}</Tx>
            <Tx small dim>{String(n.createdAt).slice(0, 10)}</Tx>
          </Card>
        </Pressable>
      ))}
    </Screen>
  )
}
