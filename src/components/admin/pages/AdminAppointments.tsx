import { useEffect, useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import {
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  RefreshCcw,
  Search,
  X
} from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { Appointment, AppointmentStatus, Service } from '../../../lib/types'
import { formatTimeLabel } from '../../../lib/availability'
import PageHeader from '../PageHeader'
import StatusBadge from '../StatusBadge'

const STATUSES: AppointmentStatus[] = [
  'pending',
  'confirmed',
  'completed',
  'cancelled'
]

export default function AdminAppointments() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Appointment | null>(null)

  async function load(silent = false) {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const [a, s] = await Promise.all([
        supabase
          .from('appointments')
          .select('*')
          .order('appointment_date', { ascending: false })
          .order('start_time', { ascending: false }),
        supabase.from('services').select('*')
      ])
      if (a.data) setAppointments(a.data as Appointment[])
      if (s.data) setServices(s.data as Service[])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const serviceById = useMemo(() => {
    const m = new Map<string, Service>()
    services.forEach((s) => m.set(s.id, s))
    return m
  }, [services])

  const filtered = useMemo(() => {
    let list = appointments
    if (filter !== 'all') list = list.filter((a) => a.status === filter)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (a) =>
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          (serviceById.get(a.service_id)?.name || '').toLowerCase().includes(q)
      )
    }
    return list
  }, [appointments, filter, query, serviceById])

  async function updateStatus(id: string, status: AppointmentStatus) {
    const prev = appointments
    const prevSelected = selected
    setAppointments((list) =>
      list.map((a) => (a.id === id ? { ...a, status } : a))
    )
    if (selected?.id === id) setSelected({ ...selected, status })
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id)
    if (error) {
      setAppointments(prev)
      setSelected(prevSelected)
      alert(
        error.code === '23P01'
          ? 'This time overlaps another booking.'
          : 'Failed to update status. Please try again.'
      )
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Bookings"
        title="Appointments"
        description="Review every appointment request, confirm bookings and keep the day flowing smoothly."
        actions={
          <button
            onClick={() => load(true)}
            disabled={refreshing}
            className="btn-secondary"
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCcw className="h-4 w-4" />
            )}
            Refresh
          </button>
        }
      />

      <div className="card mb-5">
        <div className="p-4 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input
              className="input pl-10"
              placeholder="Search by client, email, phone or service"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto">
            <FilterPill
              active={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All
            </FilterPill>
            {STATUSES.map((s) => (
              <FilterPill
                key={s}
                active={filter === s}
                onClick={() => setFilter(s)}
              >
                <span className="capitalize">{s}</span>
              </FilterPill>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-ink-500 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading appointments…
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-ink-500">
          <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-ink-400" />
          No appointments match your filters.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 text-[11px] uppercase tracking-wider text-ink-500 border-b border-cream-200 bg-cream-50/60">
            <div className="col-span-3">Client</div>
            <div className="col-span-3">Service</div>
            <div className="col-span-3">Date & time</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
          <ul className="divide-y divide-cream-200">
            {filtered.map((a) => {
              const svc = serviceById.get(a.service_id)
              return (
                <li
                  key={a.id}
                  className="px-5 py-4 grid md:grid-cols-12 gap-3 items-center hover:bg-cream-50/60 transition cursor-pointer"
                  onClick={() => setSelected(a)}
                >
                  <div className="md:col-span-3">
                    <div className="font-medium text-ink-900">{a.full_name}</div>
                    <div className="text-xs text-ink-500 truncate">{a.email}</div>
                  </div>
                  <div className="md:col-span-3 text-sm text-ink-700">
                    {svc?.name || 'Service'}
                  </div>
                  <div className="md:col-span-3 text-sm text-ink-700">
                    {format(parseISO(a.appointment_date), 'EEE, MMM d, yyyy')}{' '}
                    <span className="text-ink-500">·</span>{' '}
                    {formatTimeLabel(a.start_time)}
                  </div>
                  <div className="md:col-span-2">
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="md:col-span-1 md:text-right text-sm text-teal-700">
                    View
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {selected && (
        <DetailDrawer
          appointment={selected}
          service={serviceById.get(selected.service_id) || null}
          onClose={() => setSelected(null)}
          onUpdateStatus={(s) => updateStatus(selected.id, s)}
        />
      )}
    </div>
  )
}

function FilterPill({
  active,
  onClick,
  children
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap text-sm rounded-full px-3.5 py-1.5 border transition
        ${active ? 'bg-ink-900 border-ink-900 text-cream-50' : 'bg-white border-cream-200 text-ink-700 hover:border-ink-300'}
      `}
    >
      {children}
    </button>
  )
}

function DetailDrawer({
  appointment,
  service,
  onClose,
  onUpdateStatus
}: {
  appointment: Appointment
  service: Service | null
  onClose: () => void
  onUpdateStatus: (s: AppointmentStatus) => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white shadow-card h-full overflow-y-auto">
        <div className="p-6 border-b border-cream-200 flex items-start justify-between">
          <div>
            <div className="label mb-1">Appointment</div>
            <div className="font-display text-2xl">{appointment.full_name}</div>
            <div className="mt-2">
              <StatusBadge status={appointment.status} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-9 w-9 rounded-full border border-ink-300/40 grid place-items-center"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <DetailRow label="Service" value={service?.name || '—'} />
          <DetailRow
            label="Date"
            value={format(parseISO(appointment.appointment_date), 'EEEE, MMMM d, yyyy')}
          />
          <DetailRow
            label="Time"
            value={`${formatTimeLabel(appointment.start_time)} – ${formatTimeLabel(appointment.end_time)}`}
          />
          <div>
            <div className="label mb-2">Contact</div>
            <a
              href={`mailto:${appointment.email}`}
              className="flex items-center gap-2 text-sm text-ink-900 hover:text-teal-700"
            >
              <Mail className="h-4 w-4 text-ink-400" />
              {appointment.email}
            </a>
            <a
              href={`tel:${appointment.phone}`}
              className="mt-1.5 flex items-center gap-2 text-sm text-ink-900 hover:text-teal-700"
            >
              <Phone className="h-4 w-4 text-ink-400" />
              {appointment.phone}
            </a>
          </div>
          {appointment.notes && (
            <div>
              <div className="label mb-2">Pet notes</div>
              <div className="rounded-xl bg-cream-50 border border-cream-200 p-3 text-sm text-ink-700 whitespace-pre-wrap">
                {appointment.notes}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-cream-200 bg-cream-50/60">
          <div className="label mb-3">Update status</div>
          <div className="grid grid-cols-2 gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => onUpdateStatus(s)}
                className={`rounded-xl px-3 py-2.5 text-sm border capitalize transition
                  ${appointment.status === s
                    ? 'bg-teal-700 border-teal-700 text-cream-50'
                    : 'bg-white border-cream-200 hover:border-teal-300 text-ink-800'
                  }
                `}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="label mb-1">{label}</div>
      <div className="text-sm text-ink-900">{value}</div>
    </div>
  )
}
