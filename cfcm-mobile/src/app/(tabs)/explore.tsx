/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native'
import { WebView, type WebViewMessageEvent } from 'react-native-webview'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useQuery } from '@tanstack/react-query'
import { Ionicons } from '@expo/vector-icons'
import { allClassrooms, availableClassrooms, nowWindow } from '../../src/api'
import { SCENE_HTML } from '../../src/scene'
import { Btn, C, mono, Tx } from '../../src/ui'

export default function Explore() {
  const ins = useSafeAreaInsets()
  const ref = useRef<WebView>(null)
  const [ready, setReady] = useState(false)
  const [slow, setSlow] = useState(false)
  const [st, setSt] = useState<any>({ stage: 'campus' })
  const [locked, setLocked] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [note, setNote] = useState<string | null>(null)

  const rooms = useQuery({ queryKey: ['campusRooms'], queryFn: allClassrooms })
  const free = useQuery({ queryKey: ['campusFree'], queryFn: () => availableClassrooms(nowWindow()), retry: false })

  const send = (m: any) => ref.current?.injectJavaScript(`window.onRN&&window.onRN(${JSON.stringify(m)});true;`)

  useEffect(() => { const t = setTimeout(() => setSlow(true), 15000); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (ready && rooms.data && free.isFetched) send({ type: 'init', rooms: rooms.data, free: (free.data ?? []).map((r) => r.id), dark: true })
  }, [ready, rooms.data, free.isFetched])

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data)
      if (m.type === 'ready') setReady(true)
      else if (m.type === 'state') { setSt(m); setLocked(null) }
      else if (m.type === 'toast') { setNote(m.msg); setTimeout(() => setNote(null), 2200) }
    } catch {}
  }

  const search = () => {
    const text = q.trim().toLowerCase()
    if (!text) return
    if (st.stage === 'room') {
      const m = /(\d+)\D+(\d+)/.exec(text)
      if (!m) return Alert.alert('Try "3 2" for row 3, seat 2')
      send({ type: 'seat', r: Number(m[1]) - 1, c: Number(m[2]) - 1 })
    } else {
      const list = rooms.data ?? []
      const hit = list.find((r) => r.name.toLowerCase() === text) ?? list.find((r) => r.name.toLowerCase().includes(text))
      if (!hit) return Alert.alert(`No room matches "${q}"`)
      send({ type: 'room', id: hit.id })
    }
    setQ('')
  }

  const seatLabel = st.seat ? `${st.rName} · Row ${st.seat.r + 1} · Seat ${st.seat.c + 1}` : ''
  const crumbs = ['Campus', st.bName, st.rName && `Room ${st.rName}`].filter(Boolean).join(' / ')
  const hint = st.stage === 'campus' ? 'Tap a building · drag to rotate · pinch to zoom' : st.stage === 'building' ? 'Floors are split open. Tap a room' : 'Tap a desk to pick your seat'

  return (
    <View style={{ flex: 1, backgroundColor: '#050505' }}>
      <WebView
        ref={ref}
        source={{ html: SCENE_HTML, baseUrl: 'https://localhost' }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        onMessage={onMessage}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        style={{ flex: 1, backgroundColor: '#050505' }}
      />

      {(!ready || !rooms.data) && (
        <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#050505' }}>
          <ActivityIndicator color="#fff" />
          <Tx small dim>{slow && !ready ? 'Could not load 3D engine. Check internet.' : 'Loading campus...'}</Tx>
        </View>
      )}

      <View style={{ position: 'absolute', top: ins.top + 8, left: 12, right: 12, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        {st.stage !== 'campus' && (
          <Pressable onPress={() => send({ type: 'back' })} style={{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line, backgroundColor: 'rgba(0,0,0,0.75)' }}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </Pressable>
        )}
        <View style={{ flexShrink: 1, borderWidth: 1, borderColor: C.line, backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 10, paddingVertical: 9 }}>
          <Text numberOfLines={1} style={{ color: '#fff', fontFamily: mono, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' }}>{crumbs}</Text>
        </View>
      </View>

      {note && (
        <View style={{ position: 'absolute', top: ins.top + 60, alignSelf: 'center', backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 8 }}>
          <Text style={{ color: '#000', fontFamily: mono, fontSize: 11 }}>{note}</Text>
        </View>
      )}

      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12, gap: 8 }}>
        {st.stage === 'room' && (
          <View style={{ borderWidth: 1, borderColor: C.line, backgroundColor: 'rgba(0,0,0,0.85)', padding: 12, gap: 6 }}>
            <Tx bold>Room {st.rName}{st.lab ? ' · LAB' : ''}</Tx>
            <Tx small dim>{st.bName} · Floor {st.floor} · {st.cap} seats · {st.free} free</Tx>
            {st.seat ? (
              <>
                <Tx small bold>Row {st.seat.r + 1} / Seat {st.seat.c + 1}</Tx>
                <Btn small title={locked ? 'Selected' : 'Confirm seat'} disabled={!!locked} onPress={() => { setLocked(seatLabel); Alert.alert('Seat selected', seatLabel) }} />
              </>
            ) : <Tx small dim>PICK A SEAT</Tx>}
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 8, borderWidth: 1, borderColor: C.line, backgroundColor: 'rgba(0,0,0,0.85)', padding: 6, alignItems: 'center' }}>
          <TextInput
            value={q}
            onChangeText={setQ}
            onSubmitEditing={search}
            placeholder={st.stage === 'room' ? 'Row and seat, e.g. 3 2' : 'Find a room, e.g. 204'}
            placeholderTextColor="#666"
            style={{ flex: 1, color: '#fff', fontFamily: mono, fontSize: 12, paddingHorizontal: 8, paddingVertical: 6 }}
          />
          <Btn small outline title="Go" onPress={search} />
        </View>
        <Text style={{ color: C.mut, fontFamily: mono, fontSize: 9, letterSpacing: 1.5, textAlign: 'center', textTransform: 'uppercase' }}>{hint}</Text>
      </View>
    </View>
  )
}
