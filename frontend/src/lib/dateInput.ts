export function openDatePicker(e: React.MouseEvent<HTMLInputElement>) {
  try {
    const input = e.currentTarget as HTMLInputElement & { showPicker?: () => void }
    input.showPicker?.()
  } catch {
    // Some browsers block showPicker; native focus still works.
  }
}

export function currentMonthValue(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}
