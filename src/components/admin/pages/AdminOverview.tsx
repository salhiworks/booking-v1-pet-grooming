import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  CalendarClock,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Scissors
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { supabase } from '../../../lib/supabase'
import type { Appointment, Service } from '../../../lib/types'
import { formatTimeLabel } from '../../../lib/availability'
import PageHeader from '../PageHeader'
import StatusBadge from '../StatusBadge'
import { useBusinessToday } from '../../../hooks/useBusinessToday'

type StatCard = {
  label: string
  value: string | number
  hint?: string
  icon: any
  accent: string
}

export default function AdminOverview() {
  const [loading, setLoading] = useState(true)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [services, setServices] = useState<Service[]>([])

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const [a, s] = await Promise.all([
          supabase
            .from('appointments')
            .select('*')
            .order('appointment_date', { ascending: true }),
          supabase.from('services').select('*')
        ])
        if (a.data) setAppointments(a.data as Appointment[])
        if (s.data) setServices(s.data as Service[])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const todayYMD = useBusinessToday()

  const stats = useMemo<StatCard[]>(() => {
    const upcoming = appointments.filter(
      (a) =>
        a.status !== 'cancelled' &&
        a.status !== 'completed' &&
        a.appointment_date >= todayYMD
    )
    const pending = appointments.filter((a) => a.status === 'pending')
    const completed = appointments.filter((a) => a.status === 'completed')
    const activeServices = services.filter((s) => s.is_active)
    return [
      {
        label: 'Upcoming appointments',
        value: upcoming.length,
        hint: 'Confirmed or pending future bookings',
        icon: CalendarClock,
        accent: 'bg-teal-50 text-teal-700'
      },
      {
        label: 'Pending requests',
        value: pending.length,
        hint: 'Need your confirmation',
        icon: ClipboardList,
        accent: 'bg-sand-50 text-sand-500'
      },
      {
        label: 'Completed sessions',
        value: completed.length,
        hint: 'All-time finished grooms',
        icon: CheckCircle2,
        accent: 'bg-ink-900 text-cream-100'
      },
      {
        label: 'Active services',
        value: `${activeServices.length} / ${services.length}`,
        hint: 'Visible on the public booking page',
        icon: Scissors,
        accent: 'bg-coral-50 text-coral-500'
      }
    ]
  }, [appointments, services, todayYMD])

  const upcomingNext = useMemo(() => {
    return appointments
      .filter(
        (a) =>
          a.status !== 'cancelled' &&
          a.status !== 'completed' &&
          a.appointment_date >= todayYMD
      )
      .sort((a, b) => {
        if (a.appointment_date === b.appointment_date)
          return a.start_time.localeCompare(b.start_time)
        return a.appointment_date.localeCompare(b.appointment_date)
      })
      .slice(0, 6)
  }, [appointments, todayYMD])

  const pendingList = useMemo(() => {
    return appointments
      .filter((a) => a.status === 'pending')
      .sort((a, b) =>
        (a.appointment_date + a.start_time).localeCompare(
          b.appointment_date + b.start_time
        )
      )
      .slice(0, 5)
  }, [appointments])

  const serviceById = useMemo(() => {
    const m = new Map<string, Service>()
    services.forEach((s) => m.set(s.id, s))
    return m
  }, [services])

  return (
    <div>
      <PageHeader
        eyebrow="Studio Overview"
        title="Good to see you back"
        description="A snapshot of today's grooming studio activity, pending requests and what's coming next."
      />

      {loading ? (
        <div className="flex items-center gap-2 text-ink-500 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading dashboard…
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {stats.map((s) => (
              <div key={s.label} className="card p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`h-10 w-10 rounded-xl grid place-items-center ${s.accent}`}>
                    <s.icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="font-display text-3xl text-ink-900">{s.value}</div>
                <div className="mt-1 text-sm text-ink-700 font-medium">{s.label}</div>
                {s.hint && (
                  <div className="mt-0.5 text-xs text-ink-500">{s.hint}</div>
                )}
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-5">
            <div className="card lg:col-span-2">
              <div className="flex items-center justify-between p-5 border-b border-cream-200">
                <div>
                  <div className="font-display text-xl">Upcoming appointments</div>
                  <div className="text-xs text-ink-500 mt-0.5">
                    Next sessions, sorted by date
                  </div>
                </div>
                <Link
                  to="/admin/appointments"
                  className="text-sm text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
                >
                  View all <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
              {upcomingNext.length === 0 ? (
                <div className="p-10 text-center text-sm text-ink-500">
                  <CalendarCheck2 className="h-6 w-6 mx-auto mb-2 text-ink-400" />
                  No upcoming appointments yet.
                </div>
              ) : (
                <ul className="divide-y divide-cream-200">
                  {upcomingNext.map((a) => (
                    <li key={a.id} className="p-5 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-cream-100 grid place-items-center text-center">
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-ink-500 leading-none">
                            {format(parseISO(a.appointment_date), 'MMM')}
                          </div>
                          <div className="font-display text-lg leading-none text-ink-900">
                            {format(parseISO(a.appointment_date), 'd')}
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-ink-900 truncate">
                          {a.full_name}
                        </div>
                        <div className="text-xs text-ink-500 truncate">
                          {serviceById.get(a.service_id)?.name || 'Service'} ·{' '}
                          {formatTimeLabel(a.start_time)} – {formatTimeLabel(a.end_time)}
                        </div>
                      </div>
                      <StatusBadge status={a.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <div className="flex items-center justify-between p-5 border-b border-cream-200">
                <div>
                  <div className="font-display text-xl">Awaiting confirmation</div>
                  <div className="text-xs text-ink-500 mt-0.5">
                    Recent booking requests
                  </div>
                </div>
              </div>
              {pendingList.length === 0 ? (
                <div className="p-8 text-center text-sm text-ink-500">
                  Nothing pending. Great work.
                </div>
              ) : (
                <ul className="divide-y divide-cream-200">
                  {pendingList.map((a) => (
                    <li key={a.id} className="p-4">
                      <div className="text-sm font-medium text-ink-900">
                        {a.full_name}
                      </div>
                      <div className="text-xs text-ink-500 mt-0.5 truncate">
                        {serviceById.get(a.service_id)?.name || 'Service'}
                      </div>
                      <div className="text-xs text-ink-600 mt-1">
                        {format(parseISO(a.appointment_date), 'EEE, MMM d')} ·{' '}
                        {formatTimeLabel(a.start_time)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
