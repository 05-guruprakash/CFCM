/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react'
import { Alert } from 'react-native'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { errMsg, setTaskStatus, staffTasks } from '../../src/api'
import { Btn, Card, Chip, Err, H, Row, Screen, Tx } from '../../src/ui'

export default function Tasks() {
  const qc = useQueryClient()
  const [history, setHistory] = useState(false)
  const q = useQuery({ queryKey: ['staffTasks', history], queryFn: () => staffTasks(history) })
  const mut = useMutation({
    mutationFn: (v: { id: string; s: 'IN_PROGRESS' | 'RESOLVED' }) => setTaskStatus(v.id, v.s),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['staffTasks'] }),
    onError: (e) => Alert.alert('Error', errMsg(e)),
  })
  return (
    <Screen onRefresh={() => q.refetch()} refreshing={q.isFetching}>
      <H>{history ? 'Task history' : 'My tasks'}</H>
      <Row><Chip label="Active" on={!history} onPress={() => setHistory(false)} /><Chip label="History" on={history} onPress={() => setHistory(true)} /></Row>
      {q.isError && <Err e={q.error} />}
      {q.data?.length === 0 && <Tx dim>Nothing here.</Tx>}
      {(q.data ?? []).map((t: any) => {
        const it = t.issue ?? t
        const status = t.status ?? it.status
        return (
          <Card key={t.id}>
            <Tx bold>{it.title}</Tx>
            {!!it.description && <Tx small dim>{it.description}</Tx>}
            <Tx small dim>{it.classroom?.name ? `Room ${it.classroom.name} · ${it.classroom.building?.name ?? ''} · ` : ''}{status} · {it.priority}</Tx>
            {!history && status !== 'IN_PROGRESS' && status !== 'RESOLVED' && <Btn small outline title="Start" disabled={mut.isPending} onPress={() => mut.mutate({ id: t.id, s: 'IN_PROGRESS' })} />}
            {!history && status === 'IN_PROGRESS' && <Btn small title="Mark resolved" disabled={mut.isPending} onPress={() => mut.mutate({ id: t.id, s: 'RESOLVED' })} />}
          </Card>
        )
      })}
    </Screen>
  )
}
