const COLORS: Record<string, string> = {
  CONFIRMED: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  COMPLETED: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
  CANCELLED: 'bg-red-500/10 text-red-600 dark:text-red-400',
  REPORTED: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  ASSIGNED: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  IN_PROGRESS: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  RESOLVED: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  VERIFIED: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  REJECTED: 'bg-red-500/10 text-red-600 dark:text-red-400',
  LOW: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
  MEDIUM: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  HIGH: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  CRITICAL: 'bg-red-500/15 text-red-600 dark:text-red-400',
  BLOCKED: 'bg-red-500/10 text-red-600 dark:text-red-400',
  AVAILABLE: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
}

export default function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS[value] ?? 'bg-slate-500/10 text-slate-600'}`}>
      <i className="size-1.5 rounded-full bg-current" />
      {value.replace('_', ' ')}
    </span>
  )
}