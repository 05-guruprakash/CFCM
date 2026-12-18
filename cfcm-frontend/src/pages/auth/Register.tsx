import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeftIcon, ChalkboardTeacherIcon, GraduationCapIcon, UsersThreeIcon } from '@phosphor-icons/react'
import { classGroupsApi, registerApi } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { HOME_BY_ROLE } from '@/lib/constants'
import { cn, errorMessage } from '@/lib/utils'
import AuthShell from './AuthShell'

const schema = z
  .object({
    role: z.enum(['STUDENT', 'REPRESENTATIVE', 'FACULTY']),
    name: z.string().min(2, 'Enter your full name'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Min 8 characters'),
    classGroupId: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.role === 'REPRESENTATIVE' && !v.classGroupId) {
      ctx.addIssue({ code: 'custom', path: ['classGroupId'], message: 'Pick your class' })
    }
  })
type Form = z.infer<typeof schema>

const ROLES = [
  { id: 'STUDENT', icon: GraduationCapIcon, t: 'Student', d: 'Explore rooms and pick your bench' },
  { id: 'REPRESENTATIVE', icon: UsersThreeIcon, t: 'Class rep', d: 'Book rooms for your class' },
  { id: 'FACULTY', icon: ChalkboardTeacherIcon, t: 'Faculty', d: 'See where your classes sit' },
] as const

const selectCls =
  'h-10 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25'

export default function Register() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState<0 | 1>(0)
  const groups = useQuery({ queryKey: ['classGroups'], queryFn: classGroupsApi })

  const { register, handleSubmit, watch, setValue, trigger, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'STUDENT', name: '', email: '', password: '', classGroupId: '' },
  })
  const role = watch('role')

  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />

  const onSubmit = async (v: Form) => {
    try {
      await registerApi({ ...v, classGroupId: v.classGroupId || undefined })
      const u = await login(v.email, v.password)
      toast.success(`Welcome, ${u.name.split(' ')[0]}!`)
      navigate(HOME_BY_ROLE[u.role], { replace: true })
    } catch (e) {
      toast.error(errorMessage(e, 'Cannot reach the server'))
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle={step === 0 ? 'First, tell us who you are.' : 'Almost there. A few details.'}
      footer={<>Already registered? <Link to="/login" className="font-medium text-primary hover:underline">Log in</Link></>}
    >
      <div className="mb-6 flex gap-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div className="h-full bg-primary" animate={{ width: step >= i ? '100%' : '0%' }} transition={{ duration: 0.5 }} />
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait" initial={false}>
          {step === 0 ? (
            <motion.div key="s0" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }} className="space-y-3">
              {ROLES.map((r) => (
                <motion.button
                  key={r.id}
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setValue('role', r.id)}
                  className={cn(
                    'flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors',
                    role === r.id ? 'border-primary bg-primary/5 ring-2 ring-primary/30' : 'hover:bg-muted/60'
                  )}
                >
                  <span className={cn('grid size-12 place-items-center rounded-xl', role === r.id ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    <r.icon weight="duotone" className="size-6" />
                  </span>
                  <span>
                    <span className="block font-medium">{r.t}</span>
                    <span className="text-sm text-muted-foreground">{r.d}</span>
                  </span>
                </motion.button>
              ))}
              <Button type="button" size="lg" className="mt-2 w-full" onClick={() => setStep(1)}>Continue</Button>
            </motion.div>
          ) : (
            <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.25 }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" autoComplete="name" {...register('name')} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete="new-password" {...register('password')} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              {role !== 'FACULTY' && (
                <div className="space-y-2">
                  <Label htmlFor="cg">Your class {role === 'STUDENT' && <span className="text-muted-foreground">(optional)</span>}</Label>
                  <select id="cg" className={selectCls} {...register('classGroupId')}>
                    <option value="">{groups.isLoading ? 'Loading…' : 'Select class'}</option>
                    {(groups.data ?? []).map((g) => (
                      <option key={g.id} value={g.id}>{g.name} · {g.department.name}</option>
                    ))}
                  </select>
                  {errors.classGroupId && <p className="text-xs text-destructive">{errors.classGroupId.message}</p>}
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" size="lg" onClick={() => setStep(0)}>
                  <ArrowLeftIcon weight="bold" />
                </Button>
                <Button type="submit" size="lg" className="flex-1" disabled={isSubmitting} onClick={() => trigger()}>
                  {isSubmitting ? 'Creating…' : 'Create account'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </AuthShell>
  )
}