import { addDays, parseDateInput, toDateInputValue } from './format'
import type { BookedDateRange } from '@/types'

export function isDateUnavailable(date: Date, ranges: BookedDateRange[]): boolean {
  const time = date.getTime()

  return ranges.some((range) => {
    const start = parseDateInput(range.checkIn)
    const end = parseDateInput(range.checkOut)

    if (!start || !end) {
      return false
    }

    return time >= start.getTime() && time < end.getTime()
  })
}

export function stayConflicts(
  checkIn: string,
  checkOut: string,
  ranges: BookedDateRange[]
): boolean {
  const start = parseDateInput(checkIn)
  const end = parseDateInput(checkOut)

  if (!start || !end || end.getTime() <= start.getTime()) {
    return false
  }

  return ranges.some((range) => {
    const bookedStart = parseDateInput(range.checkIn)
    const bookedEnd = parseDateInput(range.checkOut)

    if (!bookedStart || !bookedEnd) {
      return false
    }

    return start.getTime() < bookedEnd.getTime() && end.getTime() > bookedStart.getTime()
  })
}

export function nextAvailableDate(ranges: BookedDateRange[], from: Date): string {
  let candidate = new Date(from.getTime())

  while (isDateUnavailable(candidate, ranges)) {
    candidate = addDays(candidate, 1)
  }

  return toDateInputValue(candidate)
}
