import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { errorMessage } from '@/lib/utils'
import PageHeader from '@/components/shared/PageHeader'
import ThemeToggle from '@/components/marketing/ThemeToggle'

interface Settings { campusUtcOffset: string; bookingWindowStart: string; bookingWindowEnd: string }

export default function Settings() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['adminSettings'], queryFn: () => api.get<Settings>('/admin/settings').then((r) => r.data) })
  const rows = data ? [['Campus time zone (UTC)', data.campusUtcOffset], ['Booking opens', data.bookingWindowStart], ['Booking closes', data.bookingWindowEnd]] : []

  return (
    <>
      <PageHeader title="Settings" description="Campus configuration. Edit values in the server environment." />
      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {isError && <p className="text-sm text-destructive">{errorMessage(error)}</p>}
      <div className="max-w-xl border">
        {rows.map(([l, v]) => (
          <div key={l} className="flex items-center justify-between border-b p-4 last:border-b-0">
            <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">{l}</span>
            <span className="font-heading text-lg font-bold">{v}</span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t p-4">
          <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">Theme</span>
          <ThemeToggle />
        </div>
      </div>
    </>
  )
}