const MS_PER_DAY = 24 * 60 * 60 * 1000

export { formatCurrency, formatCurrencyDetailed } from './currency'

function resolveDisplayDate(value: string | Date): Date {
  if (value instanceof Date) {
    return value
  }

  return parseDateInput(value) ?? new Date(value)
}

export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(resolveDisplayDate(value))
}

export function formatDateShort(value: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(resolveDisplayDate(value))
}

export function formatDateRange(checkIn: string | Date, checkOut: string | Date): string {
  return `${formatDate(checkIn)} — ${formatDate(checkOut)}`
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime())
  next.setDate(next.getDate() + days)
  return next
}

export function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)

  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = parseDateInput(checkIn)
  const end = parseDateInput(checkOut)

  if (!start || !end) {
    return 0
  }

  return Math.max(0, Math.round((end.getTime() - start.getTime()) / MS_PER_DAY))
}

export function getDefaultStay() {
  const start = addDays(new Date(), 1)
  const end = addDays(start, 2)

  return {
    checkIn: toDateInputValue(start),
    checkOut: toDateInputValue(end),
  }
}

export function isValidStay(checkIn: string, checkOut: string): boolean {
  const start = parseDateInput(checkIn)
  const end = parseDateInput(checkOut)

  return Boolean(start && end && end.getTime() > start.getTime())
}

export function normalizeStay(
  checkIn: string,
  checkOut: string
): { checkIn: string; checkOut: string } {
  const today = toDateInputValue(new Date())
  const nextCheckIn =
    parseDateInput(checkIn) && checkIn >= today ? checkIn : today
  const nextCheckOut =
    parseDateInput(checkOut) && checkOut > nextCheckIn
      ? checkOut
      : toDateInputValue(addDays(parseDateInput(nextCheckIn) ?? new Date(), 1))

  return { checkIn: nextCheckIn, checkOut: nextCheckOut }
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural
}
