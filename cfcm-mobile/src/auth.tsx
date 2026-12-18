import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { loadToken, login, me, setToken, setUnauthorizedHandler } from './api'
import type { User } from './types'

interface Ctx { user: User | null; loading: boolean; signIn: (e: string, p: string) => Promise<void>; signOut: () => Promise<void> }
const AuthCtx = createContext<Ctx>({ user: null, loading: true, signIn: async () => {}, signOut: async () => {} })
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUnauthorizedHandler(() => { setToken(null); setUser(null) })
    ;(async () => {
      try { if (await loadToken()) setUser(await me()) } catch { await setToken(null) } finally { setLoading(false) }
    })()
  }, [])

  const signIn = async (email: string, password: string) => {
    await setToken(await login(email, password))
    setUser(await me())
  }
  const signOut = async () => { await setToken(null); setUser(null) }

  return <AuthCtx.Provider value={{ user, loading, signIn, signOut }}>{children}</AuthCtx.Provider>
}
