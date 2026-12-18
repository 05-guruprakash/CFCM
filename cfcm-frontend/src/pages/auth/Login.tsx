import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import { errorMessage } from '@/lib/utils'
import AuthShell from './AuthShell'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Min 6 characters'),
})
type Form = z.infer<typeof schema>

const DEMOS = [
  ['Admin', 'admin@cfcm.test', 'Admin@1234'],
  ['Rep', 'rep@cfcm.test', 'Rep@12345'],
  ['Faculty', 'kumar@cfcm.test', 'Faculty@1234'],
  ['Staff', 'staff@cfcm.test', 'Staff@1234'],
] as const

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [show, setShow] = useState(false)
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />

  const onSubmit = async (v: Form) => {
    try {
      const u = await login(v.email, v.password)
      navigate(HOME_BY_ROLE[u.role], { replace: true })
    } catch (e) {
      toast.error(errorMessage(e, 'Cannot reach the server'))
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your campus."
      footer={<>New here? <Link to="/register" className="font-medium text-primary hover:underline">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@college.edu" autoComplete="email" {...register('email')} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className="pr-11" {...register('password')} />
            <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-3 text-muted-foreground hover:text-foreground" aria-label="Toggle password">
              {show ? <EyeSlashIcon className="size-5" /> : <EyeIcon className="size-5" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Log in'}
        </Button>
      </form>

      {import.meta.env.DEV && (
        <div className="mt-6 rounded-2xl border border-dashed p-3">
          <p className="mb-2 text-center text-[11px] tracking-widest text-muted-foreground uppercase">Dev quick fill</p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {DEMOS.map(([label, email, pw]) => (
              <Button key={label} type="button" size="xs" variant="secondary" onClick={() => { setValue('email', email); setValue('password', pw) }}>
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  )
}