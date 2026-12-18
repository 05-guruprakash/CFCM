import { useState } from 'react'
import { Link } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { useAuth } from '../src/auth'
import { classGroups, errMsg, register } from '../src/api'
import { Btn, Chip, Err, Field, H, Row, Screen, Tx } from '../src/ui'

export default function Register() {
  const { signIn } = useAuth()
  const groups = useQuery({ queryKey: ['classGroups'], queryFn: classGroups })
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [classGroupId, setGroup] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const go = async () => {
    setBusy(true); setErr(null)
    try {
      await register({ name: name.trim(), email: email.trim(), password, classGroupId })
      await signIn(email.trim(), password)
    } catch (e) { setErr(errMsg(e)); Alert.alert('Registration failed', errMsg(e)) } finally { setBusy(false) }
  }
  return (
    <Screen>
      <H>Register</H>
      <Field placeholder="Full name" value={name} onChangeText={setName} />
      <Field placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Field placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Tx dim small>Class group</Tx>
      <Row>{(groups.data ?? []).map((g) => <Chip key={g.id} label={g.name} on={classGroupId === g.id} onPress={() => setGroup(g.id)} />)}</Row>
      {err && <Err e={{ message: err }} />}
      <Btn title={busy ? 'Creating...' : 'Create account'} onPress={go} disabled={busy || !name || !email || !password || !classGroupId} />
      <Link href={'/login' as any} style={{ color: '#8a8a8a', textAlign: 'center', paddingTop: 12 }}>Back to sign in</Link>
    </Screen>
  )
}
