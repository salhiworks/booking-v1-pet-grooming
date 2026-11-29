import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Sparkles,
  User
} from 'lucide-react'
import type {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot
} from '../../lib/types'
import {
  dateToYMD,
  formatDuration,
  formatMoney,
  generateAvailableSlots,
  timeToHMS
} from '../../lib/availability'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { imageForService, IMAGES } from '../../lib/images'
import { businessToday, resolveTimeZone } from '../../lib/businessTime'
import DatePicker from './DatePicker'

type Props = {
  services: Service[]
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  settings: BusinessSettings | null
  /** True while the services, hours and settings are still loading. */
  catalogLoading: boolean
  /** The services, hours, blocked dates or settings could not be loaded. */
  loadError: boolean
  /** The load failed because the tables do not exist yet (fresh database). */
  setupMissing: boolean
  onRetryLoad: () => void
  initialService: Service | null
  onClearInitial: () => void
}

type Step = 1 | 2 | 3 | 4

/** How loading the chosen day's busy times went. */
type BusyStatus = 'loading' | 'ready' | 'missing' | 'error'

type FormData = {
  full_name: string
  email: string
  phone: string
  notes: string
}

const STEP_LABELS = ['Service', 'Date & time', 'Your details', 'Requested']

export default function Booking({
  services,
  businessHours,
  blockedDates,
  settings,
  catalogLoading,
  loadError,
  setupMissing,
  onRetryLoad,
  initialService,
  onClearInitial
}: Props) {
  const [step, setStep] = useState<Step>(1)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [month, setMonth] = useState<Date | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)
  const [appointments, setAppointments] = useState<BookedSlot[]>([])
  const [slotsVersion, setSlotsVersion] = useState(0)
  const [busyStatus, setBusyStatus] = useState<BusyStatus>('loading')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<FormData>({
    full_name: '',
    email: '',
    phone: '',
    notes: ''
  })

  // undefined while settings load; null when the time zone setting is missing or invalid.
  const timeZone = catalogLoading ? undefined : resolveTimeZone(settings)

  // Track confirmed snapshot for the success screen
  const [confirmed, setConfirmed] = useState<{
    service: Service
    date: Date
    slot: TimeSlot
    form: FormData
  } | null>(null)

  // Handle external selection from Services section
  useEffect(() => {
    if (initialService) {
      setSelectedService(initialService)
      setStep(2)
      onClearInitial()
      // Scroll into view
      setTimeout(() => {
        const el = document.getElementById('booking')
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 0)
    }
  }, [initialService, onClearInitial])

  // Load busy times for the selected date (only date + times, never personal data)
  useEffect(() => {
    let cancel = false
    async function load() {
      setAppointments([])
      if (!selectedDate) return
      if (!isSupabaseConfigured) {
        // Development demo mode: no database, no busy times.
        setBusyStatus('ready')
        return
      }
      setBusyStatus('loading')
      try {
        const ymd = dateToYMD(selectedDate)
        const { data, error } = await supabase.rpc('get_booked_slots', {
          p_from: ymd,
          p_to: ymd
        })
        if (cancel) return
        if (error) {
          // Never treat a failed load as "every time is free".
          setBusyStatus(error.code === 'PGRST202' || error.code === '42883' ? 'missing' : 'error')
          return
        }
        setAppointments((data as BookedSlot[]) || [])
        setBusyStatus('ready')
      } catch {
        if (!cancel) setBusyStatus('error')
      }
    }
    load()
    return () => {
      cancel = true
    }
  }, [selectedDate, slotsVersion])

  const slots = useMemo<TimeSlot[]>(() => {
    if (!selectedDate || !selectedService || !timeZone || busyStatus !== 'ready') return []
    return generateAvailableSlots({
      date: selectedDate,
      service: selectedService,
      businessHours,
      blockedDates,
      appointments,
      settings,
      timeZone
    })
  }, [selectedDate, selectedService, businessHours, blockedDates, appointments, settings, timeZone, busyStatus])

  function goToStep(s: Step) {
    setError(null)
    setStep(s)
  }

  function pickService(s: Service) {
    setSelectedService(s)
    setSelectedDate(null)
    setSelectedSlot(null)
    goToStep(2)
  }

  function pickDate(d: Date) {
    setSelectedDate(d)
    setSelectedSlot(null)
  }

  function pickSlot(slot: TimeSlot) {
    setSelectedSlot(slot)
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedService || !selectedDate || !selectedSlot) return
    if (!form.full_name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Please complete your name, email and phone.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const appointment_date = dateToYMD(selectedSlot.start)
      const start_time = timeToHMS(selectedSlot.start)
      const end_time = timeToHMS(selectedSlot.end)

      if (!isSupabaseConfigured) {
        // Demo mode — show the success screen without inserting.
        setConfirmed({
          service: selectedService,
          date: selectedSlot.start,
          slot: selectedSlot,
          form: { ...form }
        })
        setStep(4)
        setSubmitting(false)
        return
      }

      const { error } = await supabase.from('appointments').insert({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: selectedService.id,
        appointment_date,
        start_time,
        end_time,
        status: 'pending',
        notes: form.notes.trim() || null
      })

      if (error) {
        if (error.code === '23P01') {
          // Someone else just took this time: refresh busy times, back to time selection, keep the form.
          setSelectedSlot(null)
          setSlotsVersion((v) => v + 1)
          setStep(2)
          setError(error.message || 'That time was just booked. Please choose another time.')
          return
        }
        throw error
      }

      // Snapshot for success screen
      setConfirmed({
        service: selectedService,
        date: selectedSlot.start,
        slot: selectedSlot,
        form: { ...form }
      })
      setStep(4)
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function resetBooking() {
    setStep(1)
    setSelectedService(null)
    setSelectedDate(null)
    setSelectedSlot(null)
    setAppointments([])
    setForm({ full_name: '', email: '', phone: '', notes: '' })
    setConfirmed(null)
    setError(null)
  }

  return (
    <section
      id="booking"
      className="relative py-24 lg:py-32 overflow-hidden bg-gradient-to-b from-cream-50 via-cream-100/70 to-cream-50"
    >
      <div className="pointer-events-none absolute top-20 -left-32 h-[26rem] w-[26rem] rounded-full bg-teal-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 -right-32 h-[26rem] w-[26rem] rounded-full bg-coral-100/40 blur-3xl" />

      <div className="container-page relative">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="label mb-3">Reserve Your Grooming Session</div>
          <h2 className="font-display text-4xl lg:text-5xl text-balance">
            Schedule your visit in a few gentle steps.
          </h2>
          <p className="mt-5 text-ink-600 leading-relaxed">
            Pick the service, choose a time that works for you, and we'll take
            care of the rest. We'll confirm your request shortly.
          </p>
        </div>

        {/* Step indicator */}
        <div className="max-w-3xl mx-auto mb-10">
          <div className="flex items-center justify-between">
            {STEP_LABELS.map((label, i) => {
              const idx = (i + 1) as Step
              const active = step === idx
              const done = step > idx
              return (
                <div key={label} className="flex items-center flex-1 last:flex-none">
                  <div className="flex items-center gap-3">
                    <div
                      className={`step-dot transition-all
                        ${done ? 'bg-teal-700 border-teal-700 text-cream-50' : ''}
                        ${active ? 'bg-white border-teal-700 text-teal-700 shadow-ring' : ''}
                        ${!done && !active ? 'bg-white border-ink-300/50 text-ink-400' : ''}
                      `}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : idx}
                    </div>
                    <div
                      className={`hidden sm:block text-sm ${
                        active ? 'text-ink-900 font-medium' : 'text-ink-500'
                      }`}
                    >
                      {label}
                    </div>
                  </div>
                  {i < STEP_LABELS.length - 1 && (
                    <div
                      className={`flex-1 h-px mx-3 ${
                        done ? 'bg-teal-700' : 'bg-ink-300/40'
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 max-w-6xl mx-auto">
          {/* Main panel */}
          <div className="lg:col-span-8">
            <div className="card-lux p-6 lg:p-8 min-h-[480px]">
              {loadError ? (
                setupMissing ? (
                  <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_SQL_DETAIL} />
                ) : (
                  <LoadErrorNotice onRetry={onRetryLoad} />
                )
              ) : (
              <>
              {step === 1 && (
                <StepService
                  services={services}
                  onPick={pickService}
                  selectedId={selectedService?.id}
                />
              )}

              {step === 2 && selectedService && (
                <StepDateTime
                  service={selectedService}
                  month={month ?? (timeZone ? businessToday(timeZone) : new Date())}
                  setMonth={setMonth}
                  selectedDate={selectedDate}
                  pickDate={pickDate}
                  slots={slots}
                  selectedSlot={selectedSlot}
                  pickSlot={pickSlot}
                  busyStatus={busyStatus}
                  onRetryBusy={() => setSlotsVersion((v) => v + 1)}
                  businessHours={businessHours}
                  blockedDates={blockedDates}
                  timeZone={timeZone}
                  timeZoneMissing={!!settings && settings.time_zone === undefined}
                  error={error}
                  onBack={() => goToStep(1)}
                  onContinue={() => goToStep(3)}
                />
              )}

              {step === 3 && selectedService && selectedDate && selectedSlot && (
                <StepDetails
                  form={form}
                  setForm={setForm}
                  submitting={submitting}
                  error={error}
                  onBack={() => goToStep(2)}
                  onSubmit={submitBooking}
                />
              )}

              {step === 4 && confirmed && (
                <StepSuccess
                  confirmed={confirmed}
                  studioName={settings?.business_name}
                  onReset={resetBooking}
                />
              )}
              </>
              )}
            </div>
          </div>

          {/* Summary sidebar */}
          <aside className="lg:col-span-4">
            <SummaryCard
              service={selectedService}
              date={selectedDate}
              slot={selectedSlot}
              form={form}
              step={step}
              settings={settings}
            />
          </aside>
        </div>
      </div>
    </section>
  )
}

/* -------------------- Setup and loading errors -------------------- */
const SETUP_FRESH_TITLE = "Online booking isn't set up yet."
const SETUP_UPDATE_TITLE = 'Online booking needs a database update.'
const SETUP_SQL_DETAIL = 'Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.'
const SETUP_UPDATE_DETAIL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.'
const SETUP_TIME_ZONE_DETAIL = 'Site owner: choose your business time zone in the dashboard Settings.'

function SetupNotice({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-xl border border-dashed border-coral-200 bg-coral-50 p-6 text-center">
      <div className="text-sm font-medium text-ink-900">{title}</div>
      <div className="text-xs text-ink-600 mt-1">{detail}</div>
    </div>
  )
}

function LoadErrorNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-ink-300/60 p-6 text-center">
      <div className="text-sm text-ink-600">{"We couldn't load the available times. Please try again."}</div>
      <button type="button" onClick={onRetry} className="btn-secondary mt-4">
        Try again
      </button>
    </div>
  )
}

/* -------------------- Step 1 -------------------- */
function StepService({
  services,
  onPick,
  selectedId
}: {
  services: Service[]
  onPick: (s: Service) => void
  selectedId?: string
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1 text-teal-700">
        <Sparkles className="h-4 w-4" />
        <span className="label !text-teal-700">Step 1</span>
      </div>
      <h3 className="font-display text-2xl mb-1">Choose a grooming service</h3>
      <p className="text-sm text-ink-600 mb-6">
        Pick what fits your pet best — you can always change this later.
      </p>

      {services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink-300/60 p-10 text-center text-ink-500">
          No active services yet. Please check back soon.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {services.map((s, idx) => {
            const isSel = selectedId === s.id
            return (
              <button
                key={s.id}
                onClick={() => onPick(s)}
                className={`text-left rounded-2xl border p-4 transition group flex gap-4
                  ${isSel
                    ? 'border-teal-700 bg-teal-50/70 shadow-ring'
                    : 'border-cream-200 hover:border-teal-300 bg-white hover:shadow-soft'
                  }
                `}
              >
                <div className="h-16 w-16 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={imageForService(s.name, idx)}
                    alt={s.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-ink-900 truncate">
                      {s.name}
                    </div>
                    <div className="text-teal-700 font-display text-lg leading-none">
                      {formatMoney(s.price)}
                    </div>
                  </div>
                  <div className="text-xs text-ink-500 mt-1 flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    {formatDuration(s.duration_minutes)}
                  </div>
                  {s.description && (
                    <p className="text-xs text-ink-600 mt-2 line-clamp-2">
                      {s.description}
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* -------------------- Step 2 -------------------- */
function StepDateTime({
  service,
  month,
  setMonth,
  selectedDate,
  pickDate,
  slots,
  selectedSlot,
  pickSlot,
  busyStatus,
  onRetryBusy,
  businessHours,
  blockedDates,
  timeZone,
  timeZoneMissing,
  error,
  onBack,
  onContinue
}: {
  service: Service
  month: Date
  setMonth: (d: Date) => void
  selectedDate: Date | null
  pickDate: (d: Date) => void
  slots: TimeSlot[]
  selectedSlot: TimeSlot | null
  pickSlot: (s: TimeSlot) => void
  busyStatus: BusyStatus
  onRetryBusy: () => void
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  timeZone: string | null | undefined
  timeZoneMissing: boolean
  error: string | null
  onBack: () => void
  onContinue: () => void
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1 text-teal-700">
        <CalendarIcon className="h-4 w-4" />
        <span className="label !text-teal-700">Step 2</span>
      </div>
      <h3 className="font-display text-2xl mb-1">Pick a date & time</h3>
      <p className="text-sm text-ink-600 mb-6">
        Booking a {formatDuration(service.duration_minutes)} session for{' '}
        <span className="font-medium text-ink-800">{service.name}</span>.
      </p>

      {timeZone === null &&
        (timeZoneMissing ? (
          <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
        ) : (
          <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_TIME_ZONE_DETAIL} />
        ))}

      {timeZone === undefined && (
        <div className="grid place-items-center py-16 text-sm text-ink-500">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      )}

      {timeZone && (
      <div className="grid md:grid-cols-2 gap-5">
        <DatePicker
          month={month}
          onMonthChange={setMonth}
          selected={selectedDate}
          onSelect={pickDate}
          businessHours={businessHours}
          blockedDates={blockedDates}
          timeZone={timeZone}
        />

        <div className="rounded-2xl border border-cream-200 bg-white p-5 min-h-[300px] flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-medium text-ink-900">Available times</div>
            {selectedDate && (
              <div className="text-xs text-ink-500">
                {format(selectedDate, 'EEE, MMM d')}
              </div>
            )}
          </div>

          {!selectedDate ? (
            <div className="flex-1 grid place-items-center text-center text-sm text-ink-500">
              <div>
                <CalendarIcon className="h-6 w-6 mx-auto mb-2 text-ink-400" />
                Choose a date to see available time slots.
              </div>
            </div>
          ) : busyStatus === 'missing' ? (
            <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
          ) : busyStatus === 'error' ? (
            <LoadErrorNotice onRetry={onRetryBusy} />
          ) : busyStatus === 'loading' ? (
            <div className="flex-1 grid place-items-center text-sm text-ink-500">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : slots.length === 0 ? (
            <div className="flex-1 grid place-items-center text-center text-sm text-ink-500">
              <div>
                No openings on this date. Try another day, or contact the studio
                for help.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 overflow-y-auto pr-1 max-h-[300px]">
              {slots.map((s) => {
                const isSel =
                  selectedSlot && selectedSlot.start.getTime() === s.start.getTime()
                return (
                  <button
                    key={s.start.toISOString()}
                    onClick={() => pickSlot(s)}
                    className={`rounded-xl px-3 py-2.5 text-sm border transition
                      ${isSel
                        ? 'border-teal-700 bg-teal-700 text-cream-50 shadow-warm'
                        : 'border-cream-200 hover:border-teal-300 hover:bg-teal-50/50 text-ink-800'
                      }
                    `}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
      )}

      {error && (
        <div role="alert" className="mt-5 rounded-xl bg-coral-50 border border-coral-200 text-coral-500 text-sm px-4 py-3">
          {error}
        </div>
      )}

      <div className="mt-7 flex items-center justify-between">
        <button onClick={onBack} className="btn-ghost">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          onClick={onContinue}
          disabled={!selectedDate || !selectedSlot}
          className="btn-primary"
        >
          Continue
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

/* -------------------- Step 3 -------------------- */
function StepDetails({
  form,
  setForm,
  submitting,
  error,
  onBack,
  onSubmit
}: {
  form: FormData
  setForm: (f: FormData) => void
  submitting: boolean
  error: string | null
  onBack: () => void
  onSubmit: (e: React.FormEvent) => void
}) {
  return (
    <form onSubmit={onSubmit}>
      <div className="flex items-center gap-2 mb-1 text-teal-700">
        <User className="h-4 w-4" />
        <span className="label !text-teal-700">Step 3</span>
      </div>
      <h3 className="font-display text-2xl mb-1">Your details</h3>
      <p className="text-sm text-ink-600 mb-6">
        We'll send your confirmation to the email and phone below.
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="booking-full-name" className="label mb-1.5 inline-block">Full name</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input
              id="booking-full-name"
              className="input pl-10"
              placeholder="Jordan Patel"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="booking-email" className="label mb-1.5 inline-block">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input
              id="booking-email"
              type="email"
              className="input pl-10"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="booking-phone" className="label mb-1.5 inline-block">Phone</label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input
              id="booking-phone"
              type="tel"
              className="input pl-10"
              placeholder="(555) 123-4567"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="booking-notes" className="label mb-1.5 inline-block">
            Notes about your pet <span className="text-ink-400 normal-case tracking-normal">(optional)</span>
          </label>
          <div className="relative">
            <MessageSquare className="absolute left-3.5 top-3.5 h-4 w-4 text-ink-400" />
            <textarea
              id="booking-notes"
              className="textarea pl-10 min-h-[110px]"
              placeholder="Breed, coat condition, sensitivities, preferred style…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-xl bg-coral-50 border border-coral-200 text-coral-500 text-sm px-4 py-3">
          {error}
        </div>
      )}

      <div className="mt-7 flex items-center justify-between">
        <button type="button" onClick={onBack} className="btn-ghost">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              Request appointment
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  )
}

/* -------------------- Step 4 -------------------- */
function StepSuccess({
  confirmed,
  studioName,
  onReset
}: {
  confirmed: {
    service: Service
    date: Date
    slot: TimeSlot
    form: FormData
  }
  studioName?: string
  onReset: () => void
}) {
  return (
    <div role="status" className="text-center max-w-xl mx-auto py-4">
      <div className="mx-auto h-16 w-16 rounded-full bg-teal-50 grid place-items-center text-teal-700 mb-5">
        <CheckCircle2 className="h-9 w-9" />
      </div>
      <h3 className="font-display text-3xl mb-2">Appointment requested</h3>
      <p className="text-ink-600 mb-8">
        Thank you, {confirmed.form.full_name.split(' ')[0]}. We've received your
        request and will reach out shortly to confirm. We can't wait to see you
        at {studioName || 'the studio'}.
      </p>

      <div className="rounded-2xl bg-cream-50 border border-cream-200 p-5 text-left">
        <SummaryRow label="Service" value={confirmed.service.name} />
        <SummaryRow label="Duration" value={formatDuration(confirmed.service.duration_minutes)} />
        <SummaryRow label="Price" value={formatMoney(confirmed.service.price)} />
        <SummaryRow label="Date" value={format(confirmed.date, 'EEEE, MMM d, yyyy')} />
        <SummaryRow
          label="Time"
          value={`${format(confirmed.slot.start, 'h:mm a')} – ${format(confirmed.slot.end, 'h:mm a')}`}
        />
        <SummaryRow label="Contact" value={confirmed.form.email} />
      </div>

      <button onClick={onReset} className="btn-secondary mt-8">
        Book another appointment
      </button>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b last:border-b-0 border-cream-200">
      <span className="text-xs uppercase tracking-wider text-ink-500 mt-1">
        {label}
      </span>
      <span className="text-sm text-ink-900 text-right">{value}</span>
    </div>
  )
}

/* -------------------- Summary sidebar -------------------- */
function SummaryCard({
  service,
  date,
  slot,
  form,
  step,
  settings
}: {
  service: Service | null
  date: Date | null
  slot: TimeSlot | null
  form: FormData
  step: Step
  settings: BusinessSettings | null
}) {
  if (step === 4) {
    return (
      <div className="card-lux overflow-hidden">
        <img
          src={IMAGES.bookingAccent}
          alt="A happy clean pet"
          className="h-44 w-full object-cover"
        />
        <div className="p-6">
          <div className="label mb-2">Request received</div>
          <div className="font-display text-xl text-ink-900 mb-2">
            See you soon!
          </div>
          <p className="text-sm text-ink-600">
            Watch your inbox for confirmation details. If you need to change
            anything, just call the studio.
          </p>
        </div>
      </div>
    )
  }
  return (
    <div className="card-lux overflow-hidden sticky top-24">
      <div className="relative h-40">
        <img
          src={IMAGES.bookingAccent}
          alt="Pet grooming studio detail"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/0 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-cream-50">
          <div className="text-[10px] uppercase tracking-[0.18em] opacity-80">
            Appointment summary
          </div>
          <div className="font-display text-lg">
            {settings?.business_name || 'Pawsome Studio'}
          </div>
        </div>
      </div>
      <div className="p-5 space-y-4">
        <SidebarRow
          label="Service"
          value={service ? service.name : '—'}
          sub={service ? formatDuration(service.duration_minutes) : ''}
        />
        <SidebarRow
          label="Date"
          value={date ? format(date, 'EEE, MMM d, yyyy') : '—'}
        />
        <SidebarRow
          label="Time"
          value={
            slot ? `${format(slot.start, 'h:mm a')} – ${format(slot.end, 'h:mm a')}` : '—'
          }
        />
        <SidebarRow
          label="Total"
          value={service ? formatMoney(service.price) : '—'}
          emphasize
        />
        {form.full_name && step === 3 && (
          <SidebarRow label="Booked for" value={form.full_name} />
        )}
      </div>
    </div>
  )
}

function SidebarRow({
  label,
  value,
  sub,
  emphasize
}: {
  label: string
  value: string
  sub?: string
  emphasize?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4 pb-4 border-b last:border-b-0 last:pb-0 border-cream-200">
      <div className="text-xs uppercase tracking-wider text-ink-500 mt-1">
        {label}
      </div>
      <div className="text-right">
        <div
          className={`text-sm ${emphasize ? 'font-display text-xl text-teal-700' : 'text-ink-900'}`}
        >
          {value}
        </div>
        {sub && <div className="text-xs text-ink-500 mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}
