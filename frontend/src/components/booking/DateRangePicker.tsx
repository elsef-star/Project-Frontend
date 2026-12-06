import { useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { isDateUnavailable } from '@/lib/dateAvailability'
import {
  addDays,
  formatDate,
  formatDateShort,
  nightsBetween,
  parseDateInput,
  toDateInputValue,
} from '@/lib/format'
import { cn } from '@/lib/utils'
import type { BookedDateRange } from '@/types'

interface DateRangePickerProps {
  checkIn: string
  checkOut: string
  bookedRanges: BookedDateRange[]
  onCheckInChange: (value: string) => void
  onCheckOutChange: (value: string) => void
  idPrefix?: string
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export function DateRangePicker({
  checkIn,
  checkOut,
  bookedRanges,
  onCheckInChange,
  onCheckOutChange,
  idPrefix = 'stay',
}: DateRangePickerProps) {
  const today = parseDateInput(toDateInputValue(new Date())) ?? new Date()
  const parsedStart = parseDateInput(checkIn)
  const selectedStart = parsedStart && parsedStart >= today ? parsedStart : null
  const [month, setMonth] = useState(() => {
    const base = selectedStart ?? today
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })
  const [open, setOpen] = useState(false)

  const firstWeekday = month.getDay()
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: Array<Date | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1)
    ),
  ]

  const isPast = (date: Date) => date.getTime() < today.getTime()
  const isBooked = (date: Date) => isDateUnavailable(date, bookedRanges)
  const isStart = (date: Date) => Boolean(selectedStart && date.getTime() === selectedStart.getTime())
  const isEnd = (date: Date) => {
    const end = parseDateInput(checkOut)
    return Boolean(end && date.getTime() === end.getTime())
  }
  const isInRange = (date: Date) => {
    if (!selectedStart) {
      return false
    }
    const end = parseDateInput(checkOut)
    if (!end) {
      return false
    }
    const time = date.getTime()
    return time > selectedStart.getTime() && time < end.getTime()
  }

  const selectStart = (date: Date, value: string) => {
    const nights = Math.max(
      1,
      nightsBetween(toDateInputValue(selectedStart ?? date), checkOut)
    )
    onCheckInChange(value)
    onCheckOutChange(toDateInputValue(addDays(date, nights)))
  }

  const handleSelect = (date: Date) => {
    const value = toDateInputValue(date)

    if (isPast(date) || isBooked(date)) {
      return
    }

    if (!checkIn || checkOut || date.getTime() <= (selectedStart?.getTime() ?? 0)) {
      selectStart(date, value)
      return
    }

    const blockedInBetween = selectedStart
      ? bookedRanges.some((range) => {
          const start = parseDateInput(range.checkIn)
          const end = parseDateInput(range.checkOut)

          if (!start || !end) {
            return false
          }

          return (
            start.getTime() > selectedStart.getTime() &&
            end.getTime() <= date.getTime()
          )
        })
      : false

    if (blockedInBetween) {
      selectStart(date, value)
      return
    }

    onCheckOutChange(value)
    setOpen(false)
  }

  const shiftMonth = (offset: number) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  const canGoBack =
    month.getFullYear() > today.getFullYear() ||
    (month.getFullYear() === today.getFullYear() && month.getMonth() > today.getMonth())

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm font-medium text-navy" id={`${idPrefix}-label`}>
          <CalendarDays className="h-4 w-4 text-accent" />
          Select your stay
        </label>
        {checkIn ? (
          <Badge variant={checkOut ? 'success' : 'outline'} className="text-[10px]">
            {checkOut ? 'Available for your dates' : 'Choose check-out'}
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[10px]">
            Live availability
          </Badge>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-labelledby={`${idPrefix}-label`}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-white px-3 py-2.5 text-left transition hover:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="min-w-0 text-sm">
          <span className="font-semibold text-navy">
            {checkIn ? formatDateShort(checkIn) : 'Check-in'}
          </span>
          <span className="mx-2 text-muted-foreground">—</span>
          <span className="font-semibold text-navy">
            {checkOut ? formatDateShort(checkOut) : 'Check-out'}
          </span>
        </span>
        <CalendarDays className="h-4 w-4 shrink-0 text-accent" />
      </button>

      {open ? (
        <div className="w-full max-w-full rounded-2xl border border-border bg-white p-3 shadow-luxury-lg">
          <div className="mb-3 flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => shiftMonth(-1)}
              disabled={!canGoBack}
              aria-label="Previous month"
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <p className="text-sm font-semibold text-navy">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-center text-[10px] font-bold uppercase text-muted-foreground"
              >
                {day}
              </span>
            ))}
            {cells.map((date, index) => {
              if (!date) {
                return <span key={`empty-${index}`} />
              }

              const disabled = isPast(date) || isBooked(date)
              const selected = isStart(date) || isEnd(date)

              return (
                <button
                  key={toDateInputValue(date)}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelect(date)}
                  aria-label={formatDate(date)}
                  aria-pressed={selected}
                  className={cn(
                    'flex aspect-square items-center justify-center rounded-lg text-xs font-medium transition',
                    disabled && 'cursor-not-allowed bg-secondary/40 text-muted-foreground/40 line-through',
                    !disabled && isInRange(date) && 'bg-champagne/25 text-navy',
                    !disabled && !isInRange(date) && 'text-navy hover:bg-secondary',
                    selected && '!bg-navy !text-ivory'
                  )}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-4 text-muted-foreground">
            <Info className="mt-0.5 h-3 w-3 shrink-0" />
            Struck-through dates are already booked. Check-in is 14:00 and check-out
            is 12:00.
          </p>
        </div>
      ) : null}

      {checkOut ? (
        <p className="text-[11px] text-muted-foreground">
          Selected: {formatDate(checkIn)} — {formatDate(checkOut)}
        </p>
      ) : null}
    </div>
  )
}
