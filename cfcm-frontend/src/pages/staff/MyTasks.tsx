import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { staffTasks, updateTask, imgUrl } from '@/api/staff'
import { errorMessage } from '@/lib/utils'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'

export default function MyTasks() {
  const qc = useQueryClient()
  const { data = [], isLoading, isError, error } = useQuery({ queryKey: ['staffTasks', 'active'], queryFn: () => staffTasks(false), refetchInterval: 20000 })

  const move = useMutation({
    mutationFn: (v: { id: string; status: 'IN_PROGRESS' | 'RESOLVED' }) => updateTask(v.id, v.status),
    onSuccess: (_d, v) => {
      toast.success(v.status === 'RESOLVED' ? 'Marked resolved. Admin will verify.' : 'Task started')
      qc.invalidateQueries({ queryKey: ['staffTasks'] })
      qc.invalidateQueries({ queryKey: ['notifications'] })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  return (
    <>
      <PageHeader title="My Tasks" description="Issues assigned to you" />
      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {isError && <p className="text-sm text-destructive">{errorMessage(error)}</p>}
      {!isLoading && data.length === 0 && (
        <div className="border border-dashed p-10 text-center font-mono text-xs tracking-widest text-muted-foreground uppercase">No active tasks. You're clear.</div>
      )}
      <div className="grid gap-px border bg-border md:grid-cols-2">
        {data.map((t) => (
          <div key={t.id} className="space-y-3 bg-background p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-heading text-sm font-bold uppercase">{t.title}</p>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                  {t.category.replace('_', ' ')} · Room {t.classroom.name} · {t.classroom.building.name} · Floor {t.classroom.floor}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1"><StatusBadge value={t.priority} /><StatusBadge value={t.status} /></div>
            </div>
            <p className="text-sm text-muted-foreground">{t.description}</p>
            <p className="font-mono text-[11px] text-muted-foreground">Reported by {t.reportedBy.name}</p>
            {t.imageUrls.length > 0 && (
              <div className="flex gap-2">
                {t.imageUrls.map((u) => (
                  <a key={u} href={imgUrl(u)} target="_blank" rel="noreferrer"><img src={imgUrl(u)} alt="" className="size-14 border object-cover" /></a>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              {t.status === 'ASSIGNED' && <Button size="sm" disabled={move.isPending} onClick={() => move.mutate({ id: t.id, status: 'IN_PROGRESS' })}>Start work</Button>}
              {t.status === 'IN_PROGRESS' && <Button size="sm" disabled={move.isPending} onClick={() => move.mutate({ id: t.id, status: 'RESOLVED' })}>Mark resolved</Button>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}