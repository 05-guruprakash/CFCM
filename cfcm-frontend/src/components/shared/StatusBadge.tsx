const SOLID = ['CONFIRMED', 'VERIFIED', 'AVAILABLE', 'RESOLVED']
const BAD = ['CANCELLED', 'REJECTED', 'BLOCKED', 'CRITICAL']

export default function StatusBadge({ value }: { value: string }) {
  const cls = SOLID.includes(value)
    ? 'bg-foreground text-background'
    : BAD.includes(value)
      ? 'border border-destructive/60 text-destructive'
      : ['HIGH', 'IN_PROGRESS', 'ASSIGNED'].includes(value)
        ? 'border border-foreground text-foreground'
        : 'border text-muted-foreground'
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase ${cls}`}>
      {value.replace('_', ' ')}
    </span>
  )
}