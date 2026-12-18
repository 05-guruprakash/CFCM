import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'

export default function Notifications() {
  const qc = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['notifications'], queryFn: mockApi.notifications })
  const read = useMutation({
    mutationFn: mockApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  return (
    <>
      <PageHeader title="Notifications" description="Click one to mark it as read" />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : data.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">You're all caught up.</div>
      ) : (
        <div className="max-w-2xl divide-y rounded-lg border bg-background">
          {data.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.read && read.mutate(n.id)}
              className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/40"
            >
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-blue-600'}`} />
              <div>
                <p className={`text-sm ${n.read ? 'text-muted-foreground' : 'font-medium'}`}>{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body} · {n.createdAt}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  )
}