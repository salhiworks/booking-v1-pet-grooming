import {
  addMonths,
  endOfMonth,
  format,
  isBefore,
  isSameDay,
  startOfDay,
  startOfMonth,
  subMonths
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import type { BlockedDate, BusinessHour } from '../../lib/types'
import { dateToYMD } from '../../lib/availability'
import { businessNow } from '../../lib/businessTime'

type Props = {
  month: Date
  selected: Date | null
  onMonthChange: (d: Date) => void
  onSelect: (d: Date) => void
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  timeZone?: string
}

const weekdayShort = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function DatePicker({
  month,
  selected,
  onMonthChange,
  onSelect,
  businessHours,
  blockedDates,
  timeZone
}: Props) {
  const today = startOfDay(businessNow(timeZone))

  const days = useMemo(() => {
    const monthStart = startOfMonth(month)
    const monthEnd = endOfMonth(month)
    const startWeekday = monthStart.getDay()
    const totalDays = monthEnd.getDate()

    const cells: Array<{ date: Date | null; key: string }> = []
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ date: null, key: `empty-${i}` })
    }
    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(month.getFullYear(), month.getMonth(), d)
      cells.push({ date, key: dateToYMD(date) })
    }
    return cells
  }, [month])

  function dayDisabled(date: Date): boolean {
    if (isBefore(date, today) && !isSameDay(date, today)) return true
    const weekday = date.getDay()
    const rule = businessHours.find((h) => h.weekday === weekday)
    if (!rule || !rule.is_open) return true
    if (blockedDates.some((b) => b.blocked_date === dateToYMD(date))) return true
    return false
  }

  return (
    <div className="rounded-2xl border border-cream-200 bg-white p-5">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => onMonthChange(subMonths(month, 1))}
          aria-label="Previous month"
          className="h-9 w-9 rounded-full border border-ink-300/40 grid place-items-center hover:bg-cream-100 transition"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="font-display text-lg">{format(month, 'MMMM yyyy')}</div>
        <button
          onClick={() => onMonthChange(addMonths(month, 1))}
          aria-label="Next month"
          className="h-9 w-9 rounded-full border border-ink-300/40 grid place-items-center hover:bg-cream-100 transition"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekdayShort.map((d, i) => (
          <div
            key={i}
            className="text-[11px] uppercase tracking-wider text-ink-500 text-center py-1"
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((cell) => {
          if (!cell.date) {
            return <div key={cell.key} className="h-10" />
          }
          const disabled = dayDisabled(cell.date)
          const isSelected = selected && isSameDay(cell.date, selected)
          const isToday = isSameDay(cell.date, today)

          return (
            <button
              key={cell.key}
              disabled={disabled}
              onClick={() => onSelect(cell.date!)}
              className={`relative h-10 rounded-full text-sm transition
                ${disabled ? 'text-ink-300 cursor-not-allowed' : 'text-ink-800 hover:bg-teal-50'}
                ${isSelected ? 'bg-teal-700 text-cream-50 hover:bg-teal-800' : ''}
              `}
            >
              {cell.date.getDate()}
              {isToday && !isSelected && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-1.5 h-1 w-1 rounded-full bg-teal-700" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
