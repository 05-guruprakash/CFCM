import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { mockApi } from '@/api/mock'
import { uploadIssueImage } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const CATEGORIES = ['ELECTRICAL', 'PLUMBING', 'FURNITURE', 'AIR_CONDITIONING', 'PROJECTOR', 'NETWORK', 'CLEANING', 'OTHER'] as const
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const

const schema = z.object({
  building: z.string().min(1, 'Select a building'),
  room: z.string().min(1, 'Select a room'),
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES),
  title: z.string().min(3, 'Min 3 characters'),
  description: z.string().min(10, 'Min 10 characters'),
})
type Form = z.infer<typeof schema>

const selectCls = 'h-9 w-full rounded-md border bg-background px-3 text-sm'
const Err = ({ m }: { m?: string }) => (m ? <p className="text-xs text-destructive">{m}</p> : null)

export default function ReportIssue() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [files, setFiles] = useState<File[]>([])

  const { data: buildings = [] } = useQuery({ queryKey: ['buildings'], queryFn: mockApi.buildings })
  const { data: rooms = [] } = useQuery({ queryKey: ['classrooms'], queryFn: mockApi.classrooms })

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { building: '', room: '', category: 'ELECTRICAL', priority: 'MEDIUM', title: '', description: '' },
  })
  const building = watch('building')

  const submit = useMutation({
    mutationFn: async (v: Form) => {
      const images: string[] = []
      for (const f of files) {
        try {
          images.push(await uploadIssueImage(f))
        } catch {
          toast.warning(`Could not upload ${f.name}`)
        }
      }
      return mockApi.reportIssue({ ...v, reporter: user!.name, images })
    },
    onSuccess: () => {
      ;['myIssues', 'issues', 'stats'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      toast.success('Issue reported')
      reset()
      setFiles([])
      navigate('/app/reports')
    },
    onError: () => toast.error('Could not submit issue'),
  })

  const onFiles = (list: FileList | null) => {
    if (!list) return
    const valid = Array.from(list).filter((f) => {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name} is not an image`); return false }
      if (f.size > 5 * 1024 * 1024) { toast.error(`${f.name} is over 5 MB`); return false }
      return true
    })
    setFiles((p) => [...p, ...valid].slice(0, 5))
  }

  return (
    <>
      <PageHeader title="Report an Issue" description="Tell maintenance what's wrong" />
      <form onSubmit={handleSubmit((v) => submit.mutate(v))} className="max-w-2xl space-y-4 rounded-lg border bg-background p-6">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Building</Label>
            <select className={selectCls} {...register('building')}>
              <option value="">Select...</option>
              {buildings.map((b) => <option key={b.id}>{b.name}</option>)}
            </select>
            <Err m={errors.building?.message} />
          </div>
          <div className="space-y-1.5">
            <Label>Classroom</Label>
            <select className={selectCls} {...register('room')} disabled={!building}>
              <option value="">Select...</option>
              {rooms.filter((r) => r.building === building).map((r) => <option key={r.id}>{r.name}</option>)}
            </select>
            <Err m={errors.room?.message} />
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <select className={selectCls} {...register('category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Priority</Label>
            <select className={selectCls} {...register('priority')}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Title</Label>
          <Input {...register('title')} />
          <Err m={errors.title?.message} />
        </div>
        <div className="space-y-1.5">
          <Label>Description</Label>
          <Textarea rows={4} {...register('description')} />
          <Err m={errors.description?.message} />
        </div>

        <div className="space-y-1.5">
          <Label>Photos (max 5, 5 MB each)</Label>
          <Input type="file" accept="image/*" multiple onChange={(e) => { onFiles(e.target.files); e.target.value = '' }} />
          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {files.map((f, i) => (
                <div key={i} className="relative">
                  <img src={URL.createObjectURL(f)} alt={f.name} className="size-16 rounded border object-cover" />
                  <button
                    type="button"
                    onClick={() => setFiles((p) => p.filter((_, x) => x !== i))}
                    className="absolute -right-1.5 -top-1.5 size-4 rounded-full bg-foreground text-[10px] leading-4 text-background"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button type="submit" disabled={submit.isPending}>{submit.isPending ? 'Submitting...' : 'Submit report'}</Button>
      </form>
    </>
  )
}