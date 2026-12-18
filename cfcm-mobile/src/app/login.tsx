import { useState } from 'react'
import { Link } from 'expo-router'
import { View } from 'react-native'
import { useAuth } from '../src/auth'
import { errMsg } from '../src/api'
import { Btn, Err, Field, H, Screen, Tx } from '../src/ui'

export default function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const go = async () => {
    setBusy(true); setErr(null)
    try { await signIn(email.trim(), password) } catch (e) { setErr(errMsg(e)) } finally { setBusy(false) }
  }
  return (
    <Screen>
      <View style={{ height: 80 }} />
      <H>CFCM</H>
      <Tx dim small>Campus Facility & Classroom Manager</Tx>
      <View style={{ height: 24 }} />
      <Field placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Field placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      {err && <Err e={{ message: err }} />}
      <Btn title={busy ? 'Signing in...' : 'Sign in'} onPress={go} disabled={busy || !email || !password} />
      <Link href={'/register' as any} style={{ color: '#8a8a8a', textAlign: 'center', paddingTop: 12 }}>Student? Create an account</Link>
    </Screen>
  )
}
