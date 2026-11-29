import { useEffect, useId, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { CalendarOff, Loader2, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { BlockedDate } from '../../../lib/types'
import PageHeader from '../PageHeader'

export default function AdminBlocked() {
  const uid = useId()
  const [dates, setDates] = useState<BlockedDate[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState('')
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('blocked_dates')
        .select('*')
        .order('blocked_date', { ascending: true })
      if (error) throw error
      setDates((data as BlockedDate[]) || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load blocked dates.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function add(e: React.FormEvent) {
    e.preventDefault()
    if (!date) return
    setSaving(true)
    setError(null)
    try {
      const { error } = await supabase
        .from('blocked_dates')
        .insert({ blocked_date: date, reason: reason.trim() || null })
      if (error) throw error
      setDate('')
      setReason('')
      await load()
    } catch (e: any) {
      setError(e?.message || 'Failed to add blocked date.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Remove this blocked date?')) return
    const prev = dates
    setDates((list) => list.filter((d) => d.id !== id))
    const { error } = await supabase.from('blocked_dates').delete().eq('id', id)
    if (error) {
      setDates(prev)
      alert('Failed to remove. Please try again.')
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Closures"
        title="Blocked dates"
        description="Block specific dates — holidays, training days, or studio closures — so the public booking page hides them automatically."
      />

      <div className="grid lg:grid-cols-3 gap-5">
        <form onSubmit={add} className="card p-5 lg:col-span-1 h-fit">
          <div className="font-display text-xl mb-1">Block a date</div>
          <p className="text-xs text-ink-500 mb-4">
            Pick a date and optionally add a note (e.g. "Public holiday").
          </p>
          <div className="space-y-3">
            <div>
              <label htmlFor={`${uid}-date`} className="label mb-1.5 inline-block">Date</label>
              <input
                id={`${uid}-date`}
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor={`${uid}-reason`} className="label mb-1.5 inline-block">Reason</label>
              <input
                id={`${uid}-reason`}
                className="input"
                placeholder="Optional note"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            {error && (
              <div className="rounded-xl bg-coral-50 border border-coral-200 text-coral-500 text-sm px-4 py-3">
                {error}
              </div>
            )}
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add blocked date
            </button>
          </div>
        </form>

        <div className="card lg:col-span-2 overflow-hidden">
          <div className="p-5 border-b border-cream-200">
            <div className="font-display text-xl">Upcoming closures</div>
            <div className="text-xs text-ink-500 mt-0.5">
              Dates that are currently hidden from the booking page
            </div>
          </div>
          {loading ? (
            <div className="p-10 text-center text-sm text-ink-500">
              <Loader2 className="h-4 w-4 animate-spin mx-auto" />
            </div>
          ) : dates.length === 0 ? (
            <div className="p-10 text-center text-sm text-ink-500">
              <CalendarOff className="h-6 w-6 mx-auto mb-2 text-ink-400" />
              No blocked dates yet.
            </div>
          ) : (
            <ul className="divide-y divide-cream-200">
              {dates.map((d) => (
                <li
                  key={d.id}
                  className="px-5 py-4 flex items-center gap-4 hover:bg-cream-50/60 transition"
                >
                  <div className="h-12 w-12 rounded-xl bg-cream-100 grid place-items-center text-center">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-ink-500 leading-none">
                        {format(parseISO(d.blocked_date), 'MMM')}
                      </div>
                      <div className="font-display text-lg leading-none text-ink-900">
                        {format(parseISO(d.blocked_date), 'd')}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-ink-900">
                      {format(parseISO(d.blocked_date), 'EEEE, MMMM d, yyyy')}
                    </div>
                    {d.reason && (
                      <div className="text-sm text-ink-500 truncate">{d.reason}</div>
                    )}
                  </div>
                  <button
                    onClick={() => remove(d.id)}
                    className="inline-flex items-center gap-1 text-sm text-coral-500 hover:text-coral-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
