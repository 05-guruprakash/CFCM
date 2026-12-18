import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { staffTasks } from '@/api/staff'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const active = useQuery({ queryKey: ['staffTasks', 'active'], queryFn: () => staffTasks(false) })
  const done = useQuery({ queryKey: ['staffTasks', 'history'], queryFn: () => staffTasks(true) })
  if (!user) return null
  const stats = [['Active tasks', active.data?.length ?? 0], ['Finished', done.data?.length ?? 0]] as const

  return (
    <>
      <PageHeader title="Profile" description="Your account" />
      <div className="max-w-xl border">
        <div className="flex items-center gap-4 border-b p-6">
          <span className="grid size-14 place-items-center bg-foreground font-heading text-xl font-bold text-background">{user.name.slice(0, 1).toUpperCase()}</span>
          <div>
            <p className="font-heading text-lg font-bold uppercase">{user.name}</p>
            <p className="font-mono text-xs text-muted-foreground">{user.email} · {user.role}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-px bg-border">
          {stats.map(([l, v]) => (
            <div key={l} className="bg-background p-6">
              <p className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">{l}</p>
              <p className="font-heading text-4xl font-bold">{v}</p>
            </div>
          ))}
        </div>
        <div className="border-t p-4"><Button variant="outline" onClick={() => { logout(); navigate('/login') }}>Log out</Button></div>
      </div>
    </>
  )
}