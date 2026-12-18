import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '@/api/notifications'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'

export default function Notifications() {
  const qc = useQueryClient()
  const { data = [], isLoading } = useQuery({
    queryKey: ['notifications', 'api'],
    queryFn: listNotifications,
    refetchInterval: 15000,
  })
  const refresh = () => qc.invalidateQueries({ queryKey: ['notifications'] })
  const read = useMutation({ mutationFn: markNotificationRead, onSuccess: refresh })
  const readAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh })
  const unread = data.filter((n) => !n.readAt).length

  return (
    <>
      <PageHeader title="Notifications" description="Click one to mark it as read">
        {unread > 0 && (
          <Button size="sm" variant="outline" disabled={readAll.isPending} onClick={() => readAll.mutate()}>
            Mark all read
          </Button>
        )}
      </PageHeader>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : data.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">You're all caught up.</div>
      ) : (
        <div className="max-w-2xl divide-y rounded-lg border bg-background">
          {data.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.readAt && read.mutate(n.id)}
              className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/40"
            >
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.readAt ? 'bg-transparent' : 'bg-foreground'}`} />
              <div>
                <p className={`text-sm ${n.readAt ? 'text-muted-foreground' : 'font-medium'}`}>{n.title}</p>
                <p className="text-xs text-muted-foreground">
                  {n.body} · {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  )
}
