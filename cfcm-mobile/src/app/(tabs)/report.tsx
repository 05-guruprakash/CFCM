/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react'
import { Alert, Image, Pressable, View } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { allClassrooms, errMsg, myIssues, reportIssue } from '../../src/api'
import { Btn, Card, Chip, Field, H, Row, Screen, Tx } from '../../src/ui'

const CATEGORIES = ['ELECTRICAL', 'PLUMBING', 'FURNITURE', 'AC', 'IT_EQUIPMENT', 'CLEANING', 'OTHER']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
type Img = { uri: string; fileName?: string | null; mimeType?: string | null }

export default function Report() {
  const qc = useQueryClient()
  const rooms = useQuery({ queryKey: ['campusRooms'], queryFn: allClassrooms })
  const mine = useQuery({ queryKey: ['myIssues'], queryFn: myIssues })
  const [find, setFind] = useState('')
  const [roomId, setRoomId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('OTHER')
  const [priority, setPriority] = useState('MEDIUM')
  const [images, setImages] = useState<Img[]>([])

  const matches = (rooms.data ?? []).filter((r) => `${r.name} ${r.building.name}`.toLowerCase().includes(find.toLowerCase())).slice(0, 8)
  const room = rooms.data?.find((r) => r.id === roomId)

  const pick = async (cam: boolean) => {
    if (images.length >= 3) return Alert.alert('Max 3 photos')
    const perm = cam ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) return Alert.alert('Permission needed')
    const r = cam
      ? await ImagePicker.launchCameraAsync({ quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, allowsMultipleSelection: true, selectionLimit: 3 - images.length })
    if (!r.canceled) setImages((p) => [...p, ...r.assets.map((a) => ({ uri: a.uri, fileName: a.fileName, mimeType: a.mimeType }))].slice(0, 3))
  }

  const submit = useMutation({
    mutationFn: () => reportIssue({ classroomId: roomId, title, description, category, priority, images }),
    onSuccess: () => {
      Alert.alert('Reported', 'Maintenance has been notified.')
      setTitle(''); setDescription(''); setImages([]); setRoomId(''); setFind('')
      qc.invalidateQueries({ queryKey: ['myIssues'] })
    },
    onError: (e) => Alert.alert('Could not submit', errMsg(e)),
  })

  return (
    <Screen onRefresh={() => mine.refetch()} refreshing={mine.isFetching}>
      <H>Report issue</H>
      <Tx small dim>ROOM</Tx>
      {room ? (
        <Card on><Tx bold>Room {room.name} · {room.building.name}</Tx><Btn small outline title="Change" onPress={() => setRoomId('')} /></Card>
      ) : (
        <>
          <Field placeholder="Search room or building" value={find} onChangeText={setFind} />
          <Row>{matches.map((r) => <Chip key={r.id} label={`${r.name} · ${r.building.code ?? r.building.name}`} onPress={() => setRoomId(r.id)} />)}</Row>
        </>
      )}
      <Field placeholder="Title" value={title} onChangeText={setTitle} />
      <Field placeholder="Describe the problem" value={description} onChangeText={setDescription} multiline style={{ minHeight: 90, textAlignVertical: 'top' }} />
      <Tx small dim>CATEGORY</Tx>
      <Row>{CATEGORIES.map((c) => <Chip key={c} label={c.replace('_', ' ')} on={category === c} onPress={() => setCategory(c)} />)}</Row>
      <Tx small dim>PRIORITY</Tx>
      <Row>{PRIORITIES.map((c) => <Chip key={c} label={c} on={priority === c} onPress={() => setPriority(c)} />)}</Row>
      <Tx small dim>PHOTOS (UP TO 3)</Tx>
      <Row>
        {images.map((im, i) => (
          <Pressable key={im.uri} onPress={() => setImages((p) => p.filter((_, j) => j !== i))}>
            <Image source={{ uri: im.uri }} style={{ width: 84, height: 84, borderWidth: 1, borderColor: '#fff' }} />
          </Pressable>
        ))}
      </Row>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Btn small outline title="Camera" onPress={() => pick(true)} /></View>
        <View style={{ flex: 1 }}><Btn small outline title="Gallery" onPress={() => pick(false)} /></View>
      </View>
      <Btn title={submit.isPending ? 'Submitting...' : 'Submit report'} disabled={submit.isPending || !roomId || !title || !description} onPress={() => submit.mutate()} />

      <View style={{ height: 8 }} />
      <H>My reports</H>
      {mine.data?.length === 0 && <Tx dim>No reports yet.</Tx>}
      {(mine.data ?? []).map((i: any) => (
        <Card key={i.id}>
          <Tx bold>{i.title}</Tx>
          <Tx small dim>{i.classroom?.name ? `Room ${i.classroom.name} · ` : ''}{i.status} · {i.priority}</Tx>
        </Card>
      ))}
    </Screen>
  )
}
