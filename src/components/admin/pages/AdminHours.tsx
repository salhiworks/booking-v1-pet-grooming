import { useEffect, useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { BusinessHour } from '../../../lib/types'
import { WEEKDAY_LABELS } from '../../../lib/availability'
import PageHeader from '../PageHeader'

const DEFAULTS: Array<Omit<BusinessHour, 'id'>> = WEEKDAY_LABELS.map((_, i) => ({
  weekday: i,
  is_open: i >= 2 && i <= 6, // Tue–Sat default
  start_time: '09:00:00',
  end_time: '18:00:00'
}))

export default function AdminHours() {
  const [hours, setHours] = useState<BusinessHour[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('business_hours')
        .select('*')
        .order('weekday')
      if (error) throw error
      const existing = (data as BusinessHour[]) || []
      // If there are missing weekdays, fill them in locally — we'll insert on save.
      const byDay = new Map<number, BusinessHour>(existing.map((h) => [h.weekday, h]))
      const merged = DEFAULTS.map((d) =>
        byDay.get(d.weekday) || { ...d, id: '' as any }
      )
      setHours(merged)
    } catch (e: any) {
      setError(e?.message || 'Failed to load business hours.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function update(i: number, patch: Partial<BusinessHour>) {
    setHours((list) => list.map((h, idx) => (idx === i ? { ...h, ...patch } : h)))
  }

  async function save() {
    setSaving(true)
    setError(null)
    setSavedAt(null)
    try {
      // Split into inserts and updates
      const toInsert = hours.filter((h) => !h.id)
      const toUpdate = hours.filter((h) => h.id)

      if (toInsert.length > 0) {
        const { error } = await supabase.from('business_hours').insert(
          toInsert.map((h) => ({
            weekday: h.weekday,
            is_open: h.is_open,
            start_time: h.start_time,
            end_time: h.end_time
          }))
        )
        if (error) throw error
      }

      for (const h of toUpdate) {
        const { error } = await supabase
          .from('business_hours')
          .update({
            is_open: h.is_open,
            start_time: h.start_time,
            end_time: h.end_time
          })
          .eq('id', h.id)
        if (error) throw error
      }

      setSavedAt(Date.now())
      await load()
    } catch (e: any) {
      setError(e?.message || 'Failed to save business hours.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Business hours"
        description="Define when your studio is open. These hours determine which time slots are available on the public booking page."
        actions={
          <button onClick={save} disabled={saving || loading} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : (
              <>
                <Check className="h-4 w-4" /> Save changes
              </>
            )}
          </button>
        }
      />

      {savedAt && (
        <div className="mb-5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm px-4 py-3">
          Business hours updated.
        </div>
      )}
      {error && (
        <div className="mb-5 rounded-xl bg-coral-50 border border-coral-200 text-coral-600 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-ink-500 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading hours…
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 text-[11px] uppercase tracking-wider text-ink-500 border-b border-cream-200 bg-cream-50/60">
            <div className="col-span-3">Day</div>
            <div className="col-span-3">Status</div>
            <div className="col-span-3">Opens</div>
            <div className="col-span-3">Closes</div>
          </div>
          <ul className="divide-y divide-cream-200">
            {hours.map((h, i) => (
              <li
                key={h.weekday}
                className="px-5 py-4 grid md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-3 font-medium text-ink-900">
                  {WEEKDAY_LABELS[h.weekday]}
                </div>
                <div className="md:col-span-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={h.is_open}
                      onChange={(e) => update(i, { is_open: e.target.checked })}
                      className="h-4 w-4 rounded text-teal-700"
                    />
                    <span
                      className={`text-sm ${
                        h.is_open ? 'text-teal-700' : 'text-ink-500'
                      }`}
                    >
                      {h.is_open ? 'Open' : 'Closed'}
                    </span>
                  </label>
                </div>
                <div className="md:col-span-3">
                  <input
                    type="time"
                    aria-label={`${WEEKDAY_LABELS[h.weekday]} opens`}
                    className="input"
                    value={h.start_time.slice(0, 5)}
                    disabled={!h.is_open}
                    onChange={(e) =>
                      update(i, { start_time: `${e.target.value}:00` })
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <input
                    type="time"
                    aria-label={`${WEEKDAY_LABELS[h.weekday]} closes`}
                    className="input"
                    value={h.end_time.slice(0, 5)}
                    disabled={!h.is_open}
                    onChange={(e) =>
                      update(i, { end_time: `${e.target.value}:00` })
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
