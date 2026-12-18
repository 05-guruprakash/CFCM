const COLORS: Record<string, string> = {
  CONFIRMED: 'bg-emerald-50 text-emerald-700',
  COMPLETED: 'bg-slate-100 text-slate-700',
  CANCELLED: 'bg-red-50 text-red-700',
  REPORTED: 'bg-amber-50 text-amber-700',
  ASSIGNED: 'bg-blue-50 text-blue-700',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-700',
  RESOLVED: 'bg-teal-50 text-teal-700',
  VERIFIED: 'bg-emerald-50 text-emerald-700',
  REJECTED: 'bg-red-50 text-red-700',
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-amber-50 text-amber-700',
  HIGH: 'bg-orange-50 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
  BLOCKED: 'bg-red-50 text-red-700',
  AVAILABLE: 'bg-emerald-50 text-emerald-700',
}

export default function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${COLORS[value] ?? 'bg-slate-100 text-slate-700'}`}>
      {value.replace('_', ' ')}
    </span>
  )
}