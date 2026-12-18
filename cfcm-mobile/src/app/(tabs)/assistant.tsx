import { useRef, useState } from 'react'
import { FlatList, KeyboardAvoidingView, Platform, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../src/auth'
import { ask, type Msg } from '../../src/assistant'
import { Btn, C, Field, H } from '../../src/ui'

export default function Assistant() {
  const { user } = useAuth()
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: 'Hi, I can help you find free rooms, labs and facilities. What do you need?' }])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const list = useRef<FlatList<Msg>>(null)

  const send = async () => {
    const t = text.trim()
    if (!t || busy) return
    const next: Msg[] = [...msgs, { role: 'user', content: t }]
    setMsgs(next); setText(''); setBusy(true)
    const reply = await ask(next, user?.role ?? 'USER')
    setMsgs([...next, { role: 'assistant', content: reply }]); setBusy(false)
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ padding: 16 }}><H>Assistant</H></View>
        <FlatList
          ref={list}
          data={msgs}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View style={{ alignSelf: item.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', padding: 12, borderWidth: 1, borderColor: item.role === 'user' ? '#fff' : C.line, backgroundColor: item.role === 'user' ? '#fff' : C.card }}>
              <Text style={{ color: item.role === 'user' ? '#000' : '#fff', fontSize: 14 }}>{item.content}</Text>
            </View>
          )}
          ListFooterComponent={busy ? <Text style={{ color: C.mut, paddingLeft: 16 }}>Thinking...</Text> : null}
        />
        <View style={{ flexDirection: 'row', gap: 8, padding: 12, borderTopWidth: 1, borderColor: C.line }}>
          <View style={{ flex: 1 }}><Field value={text} onChangeText={setText} placeholder="Ask about rooms, labs, bookings..." onSubmitEditing={send} returnKeyType="send" /></View>
          <Btn small title="Send" onPress={send} disabled={busy || !text.trim()} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
