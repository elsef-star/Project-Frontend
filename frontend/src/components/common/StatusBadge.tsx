import { Badge } from '@/components/ui/badge'
import type { BookingStatus } from '@/types'

const CONFIG: Record<
  BookingStatus,
  { label: string; variant: 'warning' | 'success' | 'rose' }
> = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'rose' },
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const config = CONFIG[status]

  return (
    <Badge variant={config.variant} className="gap-1.5 capitalize">
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </Badge>
  )
}
