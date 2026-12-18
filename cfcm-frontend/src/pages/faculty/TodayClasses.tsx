import { useQuery } from '@tanstack/react-query'
import { facultyToday } from '@/api/timetable'
import { errorMessage } from '@/lib/utils'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'

export default function TodayClasses() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['facultyToday'],
    queryFn: facultyToday,
    refetchInterval: 30000,
  })

  return (
    <>
      <PageHeader title="Today's Classes" description={data ? `Your periods · ${data.date}` : 'Your periods'} />

      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {isError && <p className="text-sm text-destructive">{errorMessage(error)}</p>}
      {data && data.entries.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          You have no classes today.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {(data?.entries ?? []).map((e) => (
          <Card key={e.id}>
            <CardContent className="space-y-1 pt-4">
              <p className="font-medium">{e.subject}</p>
              <p className="text-sm text-muted-foreground">
                {e.periodNumber ? `Period ${e.periodNumber} · ` : ''}
                {e.startTime}-{e.endTime} · {e.classGroup.name}
              </p>
              {e.booking ? (
                <p className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                  Room {e.booking.classroom.name} · {e.booking.classroom.building.name} · Floor {e.booking.classroom.floor}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">No room booked yet. You'll be notified when the class picks one.</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
