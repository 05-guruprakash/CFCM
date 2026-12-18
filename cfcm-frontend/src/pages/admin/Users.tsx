import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/api/client'
import { classGroupsApi } from '@/api/auth'
import { errorMessage } from '@/lib/utils'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface AdminUser {
  id: string; name: string; email: string; role: string; isActive: boolean
  classGroup: { name: string } | null
}
const ROLES = ['STUDENT', 'REPRESENTATIVE', 'FACULTY', 'STAFF', 'ADMIN']
const selectCls = 'h-9 border bg-background px-3 font-mono text-xs'

export default function Users() {
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'STUDENT', classGroupId: '' })

  const users = useQuery({ queryKey: ['adminUsers'], queryFn: () => api.get<AdminUser[]>('/admin/users').then((r) => r.data) })
  const groups = useQuery({ queryKey: ['classGroups'], queryFn: classGroupsApi })
  const refresh = () => qc.invalidateQueries({ queryKey: ['adminUsers'] })

  const create = useMutation({
    mutationFn: () => api.post('/admin/users', { ...f, classGroupId: f.classGroupId || undefined }),
    onSuccess: () => { toast.success('User created'); setOpen(false); setF({ name: '', email: '', password: '', role: 'STUDENT', classGroupId: '' }); refresh() },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const active = useMutation({
    mutationFn: (v: { id: string; isActive: boolean }) => api.patch(`/admin/users/${v.id}/active`, { isActive: v.isActive }),
    onSuccess: () => { toast.success('Updated'); refresh() },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const reset = useMutation({
    mutationFn: (v: { id: string; password: string }) => api.patch(`/admin/users/${v.id}/reset-password`, { password: v.password }),
    onSuccess: () => toast.success('Password reset'),
    onError: (e) => toast.error(errorMessage(e)),
  })

  const list = (users.data ?? []).filter((u) => (u.name + u.email + u.role).toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title="Users" description="Accounts, roles and access">
        <Button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Add user'}</Button>
      </PageHeader>

      {open && (
        <form onSubmit={(e) => { e.preventDefault(); create.mutate() }} className="mb-6 grid gap-3 border p-4 md:grid-cols-3">
          <Input placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
          <Input type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
          <Input type="password" placeholder="Password (min 8)" minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
          <select className={selectCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          {f.role === 'REPRESENTATIVE' || f.role === 'STUDENT' ? (
            <select className={selectCls} value={f.classGroupId} onChange={(e) => setF({ ...f, classGroupId: e.target.value })} required={f.role === 'REPRESENTATIVE'}>
              <option value="">Class group{f.role === 'REPRESENTATIVE' ? '' : ' (optional)'}</option>
              {(groups.data ?? []).map((g) => <option key={g.id} value={g.id}>{g.name} · {g.department.name}</option>)}
            </select>
          ) : <span />}
          <Button type="submit" disabled={create.isPending}>{create.isPending ? 'Creating...' : 'Create user'}</Button>
        </form>
      )}

      <Input placeholder="Search name, email, role..." value={q} onChange={(e) => setQ(e.target.value)} className="mb-4 max-w-sm" />
      {users.isError && <p className="mb-3 text-sm text-destructive">{errorMessage(users.error)}</p>}

      <div className="border">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Class</TableHead><TableHead>Status</TableHead><TableHead /></TableRow>
          </TableHeader>
          <TableBody>
            {list.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell className="font-mono text-xs">{u.email}</TableCell>
                <TableCell className="font-mono text-xs">{u.role}</TableCell>
                <TableCell>{u.classGroup?.name ?? '-'}</TableCell>
                <TableCell className="font-mono text-xs uppercase">{u.isActive ? 'Active' : 'Disabled'}</TableCell>
                <TableCell className="space-x-2 text-right whitespace-nowrap">
                  <Button size="sm" variant="outline" onClick={() => {
                    const password = window.prompt(`New password for ${u.name} (min 8 characters)`)
                    if (password && password.length >= 8) reset.mutate({ id: u.id, password })
                    else if (password) toast.error('Password must be at least 8 characters')
                  }}>Reset pw</Button>
                  <Button size="sm" variant="outline" onClick={() => active.mutate({ id: u.id, isActive: !u.isActive })}>{u.isActive ? 'Disable' : 'Enable'}</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}