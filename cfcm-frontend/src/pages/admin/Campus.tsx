import { useQuery } from '@tanstack/react-query'
import { mockApi } from '@/api/mock'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'

export default function Campus() {
  const { data: buildings = [] } = useQuery({ queryKey: ['buildings'], queryFn: mockApi.buildings })
  const { data: rooms = [] } = useQuery({ queryKey: ['classrooms'], queryFn: mockApi.classrooms })

  return (
    <>
      <PageHeader title="Campus" description="Buildings and floors" />
      <div className="grid gap-3 md:grid-cols-3">
        {buildings.map((b) => (
          <Card key={b.id}>
            <CardContent className="pt-4">
              <p className="font-medium">{b.name}</p>
              <p className="text-sm text-muted-foreground">
                {b.floors} floors · {rooms.filter((r) => r.building === b.name).length} rooms
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
