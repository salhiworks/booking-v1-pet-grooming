import { useEffect, useId, useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { BusinessSettings } from '../../../lib/types'
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../../lib/businessTime'
import PageHeader from '../PageHeader'

type FormState = {
  id: string | null
  business_name: string
  business_email: string
  business_phone: string
  business_address: string
  slot_interval_minutes: number
  booking_notice_hours: number
  time_zone: string
}

const EMPTY: FormState = {
  id: null,
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: DEFAULT_TIME_ZONE
}

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed'

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === '1'
  } catch {
    return false
  }
}

export default function AdminSettings() {
  const uid = useId()
  const [form, setForm] = useState<FormState>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The saved time zone (no row yet means the sample default applies); null until loaded.
  const [savedTimeZone, setSavedTimeZone] = useState<string | null>(null)
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed)
  const showTzReminder = !tzReminderDismissed && savedTimeZone === DEFAULT_TIME_ZONE

  function dismissTzReminder() {
    setTzReminderDismissed(true)
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1')
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  }

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('business_settings')
        .select('*')
        .limit(1)
        .maybeSingle()
      if (error && error.code !== 'PGRST116') throw error
      setSavedTimeZone(data ? (data as BusinessSettings).time_zone ?? null : DEFAULT_TIME_ZONE)
      if (data) {
        const s = data as BusinessSettings
        setForm({
          id: s.id,
          business_name: s.business_name || '',
          business_email: s.business_email || '',
          business_phone: s.business_phone || '',
          business_address: s.business_address || '',
          slot_interval_minutes: s.slot_interval_minutes || 30,
          booking_notice_hours: s.booking_notice_hours || 2,
          time_zone: s.time_zone || DEFAULT_TIME_ZONE
        })
      }
    } catch (e: any) {
      setError(e?.message || 'Unable to load settings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSavedAt(null)
    try {
      const payload = {
        business_name: form.business_name.trim(),
        business_email: form.business_email.trim(),
        business_phone: form.business_phone.trim(),
        business_address: form.business_address.trim(),
        slot_interval_minutes: form.slot_interval_minutes,
        booking_notice_hours: form.booking_notice_hours,
        time_zone: form.time_zone.trim() || 'America/New_York'
      }
      if (form.id) {
        const { error } = await supabase
          .from('business_settings')
          .update(payload)
          .eq('id', form.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('business_settings').insert(payload)
        if (error) throw error
      }
      setSavedAt(Date.now())
      await load()
    } catch (e: any) {
      setError(e?.message || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Studio"
        title="Business settings"
        description="Edit your studio's contact details and configure how appointments are scheduled."
        actions={
          <button
            form="settings-form"
            type="submit"
            disabled={saving || loading}
            className="btn-primary"
          >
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
        <div role="status" className="mb-5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm px-4 py-3">
          Settings updated.
        </div>
      )}
      {error && (
        <div role="alert" className="mb-5 rounded-xl bg-coral-50 border border-coral-200 text-coral-500 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-ink-500 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading settings…
        </div>
      ) : (
        <form
          id="settings-form"
          onSubmit={save}
          className="grid lg:grid-cols-3 gap-5"
        >
          <div className="card p-6 lg:col-span-2">
            <div className="font-display text-xl mb-1">Contact details</div>
            <p className="text-xs text-ink-500 mb-5">
              These details appear on the public website and in client communications.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor={`${uid}-name`} className="label mb-1.5 inline-block">Business Name</label>
                <input
                  id={`${uid}-name`}
                  className="input"
                  value={form.business_name}
                  onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                  placeholder="Pawsome Pet Grooming Studio"
                  required
                />
              </div>
              <div>
                <label htmlFor={`${uid}-email`} className="label mb-1.5 inline-block">Business Email</label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  className="input"
                  value={form.business_email}
                  onChange={(e) => setForm({ ...form, business_email: e.target.value })}
                  placeholder="hello@pawsome.studio"
                />
              </div>
              <div>
                <label htmlFor={`${uid}-phone`} className="label mb-1.5 inline-block">Business Phone</label>
                <input
                  id={`${uid}-phone`}
                  className="input"
                  value={form.business_phone}
                  onChange={(e) => setForm({ ...form, business_phone: e.target.value })}
                  placeholder="(555) 123-4567"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={`${uid}-address`} className="label mb-1.5 inline-block">Business Address</label>
                <input
                  id={`${uid}-address`}
                  className="input"
                  value={form.business_address}
                  onChange={(e) => setForm({ ...form, business_address: e.target.value })}
                  placeholder="123 Cedar Lane, Brooklyn, NY"
                />
              </div>
            </div>
          </div>

          <div className="card p-6 h-fit">
            <div className="font-display text-xl mb-1">Booking rules</div>
            <p className="text-xs text-ink-500 mb-5">
              Control how the booking page generates time slots.
            </p>
            <div className="space-y-4">
              <div>
                <label htmlFor={`${uid}-slot`} className="label mb-1.5 inline-block">Slot Interval (min)</label>
                <input
                  id={`${uid}-slot`}
                  type="number"
                  className="input"
                  value={form.slot_interval_minutes}
                  min={5}
                  step={5}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slot_interval_minutes: parseInt(e.target.value || '0', 10)
                    })
                  }
                  required
                />
                <p className="text-xs text-ink-500 mt-1.5">
                  How often new slots appear (e.g. every 30 minutes).
                </p>
              </div>
              <div>
                <label htmlFor={`${uid}-notice`} className="label mb-1.5 inline-block">Booking Notice (hours)</label>
                <input
                  id={`${uid}-notice`}
                  type="number"
                  className="input"
                  value={form.booking_notice_hours}
                  min={0}
                  step={1}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      booking_notice_hours: parseInt(e.target.value || '0', 10)
                    })
                  }
                  required
                />
                <p className="text-xs text-ink-500 mt-1.5">
                  Minimum lead time before a booking can start.
                </p>
              </div>
              <div>
                <label htmlFor={`${uid}-tz`} className="label mb-1.5 inline-block">Time Zone</label>
                <select
                  id={`${uid}-tz`}
                  className="input"
                  value={form.time_zone}
                  onChange={(e) => setForm({ ...form, time_zone: e.target.value })}
                >
                  {timeZoneOptions(form.time_zone).map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-ink-500 mt-1.5">
                  Bookings, availability and booking notice use this time zone.
                </p>
                {showTzReminder && (
                  <p className="text-xs text-ink-500 mt-1.5">
                    Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}. Choose
                    yours so available times and booking notice are right.{' '}
                    <button
                      type="button"
                      onClick={dismissTzReminder}
                      className="font-medium text-teal-700 hover:underline"
                    >
                      It's correct
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
