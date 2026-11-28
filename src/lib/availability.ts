import {
  addMinutes,
  format,
  isBefore,
  isEqual,
  isSameDay,
  parse,
  set
} from 'date-fns'
import type {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot
} from './types'
import { businessNow } from './businessTime'

export const WEEKDAY_LABELS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
]

/**
 * Combine a YYYY-MM-DD date string with a HH:mm:ss time string into a Date.
 * Returns null if either input is missing or malformed.
 */
export function combineDateAndTime(
  dateStr: string,
  timeStr: string
): Date | null {
  if (!dateStr || !timeStr) return null
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10))
  const [h, mi, s] = timeStr.split(':').map((n) => parseInt(n, 10))
  if ([y, m, d, h, mi].some((n) => Number.isNaN(n))) return null
  const date = new Date(y, m - 1, d, h, mi, s || 0, 0)
  if (Number.isNaN(date.getTime())) return null
  return date
}

export function dateToYMD(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function timeToHMS(date: Date): string {
  return format(date, 'HH:mm:ss')
}

/**
 * Generate available time slots for a given date and selected service.
 * Honors business_hours, blocked_dates, booking_notice_hours, slot_interval_minutes,
 * service duration, and busy times (pending/confirmed bookings).
 */
export function generateAvailableSlots(params: {
  date: Date
  service: Service
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  appointments: BookedSlot[]
  settings: BusinessSettings | null
  /** The business time zone (see resolveTimeZone). */
  timeZone: string
  now?: Date
}): TimeSlot[] {
  const {
    date,
    service,
    businessHours,
    blockedDates,
    appointments,
    settings,
    timeZone,
    now = businessNow(timeZone)
  } = params

  if (!service) return []

  const slotInterval = settings?.slot_interval_minutes ?? 30
  const noticeHours = settings?.booking_notice_hours ?? 2
  const duration = service.duration_minutes

  const weekday = date.getDay()
  const dayRule = businessHours.find((h) => h.weekday === weekday)
  if (!dayRule || !dayRule.is_open) return []

  const dateYMD = dateToYMD(date)
  if (blockedDates.some((b) => b.blocked_date === dateYMD)) return []

  const dayStart = combineDateAndTime(dateYMD, dayRule.start_time)
  const dayEnd = combineDateAndTime(dateYMD, dayRule.end_time)
  if (!dayStart || !dayEnd || !isBefore(dayStart, dayEnd)) return []

  const minStart = addMinutes(now, noticeHours * 60)

  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateYMD
  )

  const slots: TimeSlot[] = []
  let cursor = dayStart
  while (true) {
    const slotEnd = addMinutes(cursor, duration)
    if (slotEnd.getTime() > dayEnd.getTime()) break

    // Booking notice
    if (isBefore(cursor, minStart) && !isEqual(cursor, minStart)) {
      cursor = addMinutes(cursor, slotInterval)
      continue
    }

    // Overlap check: new_start < existing_end && new_end > existing_start
    const overlap = dayAppointments.some((a) => {
      const exStart = combineDateAndTime(a.appointment_date, a.start_time)
      const exEnd = combineDateAndTime(a.appointment_date, a.end_time)
      if (!exStart || !exEnd) return false
      return cursor.getTime() < exEnd.getTime() && slotEnd.getTime() > exStart.getTime()
    })

    if (!overlap) {
      slots.push({
        start: cursor,
        end: slotEnd,
        label: format(cursor, 'h:mm a')
      })
    }

    cursor = addMinutes(cursor, slotInterval)
  }

  return slots
}

export function isDateBookable(params: {
  date: Date
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
}): boolean {
  const { date, businessHours, blockedDates } = params
  const weekday = date.getDay()
  const rule = businessHours.find((h) => h.weekday === weekday)
  if (!rule || !rule.is_open) return false
  if (blockedDates.some((b) => b.blocked_date === dateToYMD(date))) return false
  return true
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value)
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rem = minutes % 60
  if (rem === 0) return `${hours} hr`
  return `${hours} hr ${rem} min`
}

export function formatTimeLabel(timeStr: string): string {
  // expects HH:mm:ss
  try {
    const d = parse(timeStr.slice(0, 5), 'HH:mm', new Date())
    if (Number.isNaN(d.getTime())) return timeStr
    return format(d, 'h:mm a')
  } catch {
    return timeStr
  }
}

export function formatDateLabel(dateStr: string): string {
  // expects YYYY-MM-DD
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10))
  if (!y || !m || !d) return dateStr
  const date = new Date(y, m - 1, d)
  return format(date, 'EEE, MMM d, yyyy')
}

export function todayAt(hour = 0, minute = 0): Date {
  return set(new Date(), {
    hours: hour,
    minutes: minute,
    seconds: 0,
    milliseconds: 0
  })
}

export function sameDay(a: Date, b: Date): boolean {
  return isSameDay(a, b)
}
