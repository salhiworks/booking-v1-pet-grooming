import type { AppointmentStatus } from '../../lib/types'

const STYLE: Record<AppointmentStatus, string> = {
  pending: 'bg-sand-50 text-sand-500 border-sand-200',
  confirmed: 'bg-teal-50 text-teal-700 border-teal-200',
  cancelled: 'bg-coral-50 text-coral-500 border-coral-200',
  completed: 'bg-ink-900 text-cream-100 border-ink-900'
}

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`badge border ${STYLE[status] || ''} capitalize`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  )
}
