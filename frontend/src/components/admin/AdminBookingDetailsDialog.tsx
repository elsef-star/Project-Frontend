import {
  CalendarDays,
  Check,
  Coffee,
  Mail,
  MessageSquare,
  Plane,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { SmartImage } from '@/components/common/SmartImage'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDateRange } from '@/lib/format'
import { useCurrency } from '@/hooks/useCurrency'
import type { Booking, BookingStatus } from '@/types'

interface AdminBookingDetailsDialogProps {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
  busy?: boolean
  onStatusChange: (status: BookingStatus) => void
}

export function AdminBookingDetailsDialog({
  booking,
  open,
  onOpenChange,
  busy = false,
  onStatusChange,
}: AdminBookingDetailsDialogProps) {
  const { formatCurrencyDetailed } = useCurrency()
  if (!booking) {
    return null
  }

  const guest =
    typeof booking.user === 'string'
      ? { name: 'Guest', email: 'Account removed' }
      : { name: booking.user.name, email: booking.user.email }
  const room =
    typeof booking.room === 'string'
      ? null
      : {
          title: booking.room.title,
          number: booking.room.roomNumber,
          type: booking.room.type,
          floor: booking.room.floor,
          image: booking.room.images[0],
        }
  const reference = `#${booking._id.slice(-6).toUpperCase()}`
  const extras = [
    { key: 'breakfast', label: 'Breakfast', icon: Coffee, active: booking.extras.breakfast },
    {
      key: 'airportTransfer',
      label: 'Airport transfer',
      icon: Plane,
      active: booking.extras.airportTransfer,
    },
    { key: 'spaAccess', label: 'Spa access', icon: Sparkles, active: booking.extras.spaAccess },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto p-0">
        <div className="relative overflow-hidden bg-navy p-5 text-ivory">
          {room ? (
            <SmartImage
              src={room.image}
              alt=""
              containerClassName="absolute inset-0 opacity-25"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/60" />
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-champagne">
                  Reservation {reference}
                </p>
                <DialogTitle className="mt-1 text-ivory">
                  {room ? room.title : 'Reserved room'}
                </DialogTitle>
                <DialogDescription className="text-ivory/65">
                  {room
                    ? `Room ${room.number} Â· Floor ${room.floor} Â· ${room.type}`
                    : 'Room details are no longer available.'}
                </DialogDescription>
              </div>
              <StatusBadge status={booking.status} />
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-ivory p-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy font-serif text-lg font-semibold text-champagne">
              {guest.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-navy">{guest.name}</p>
              <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                <Mail className="h-3 w-3 shrink-0" />
                {guest.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-border p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5 text-accent" />
                Stay
              </p>
              <p className="mt-1 font-semibold text-navy">
                {formatDateRange(booking.checkIn, booking.checkOut)}
              </p>
            </div>
            <div className="rounded-xl border border-border p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <Users className="h-3.5 w-3.5 text-accent" />
                Guests
              </p>
              <p className="mt-1 font-semibold text-navy">
                {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Enhancements
            </p>
            <div className="flex flex-wrap gap-2">
              {extras.map((extra) => {
                const Icon = extra.icon

                return (
                  <span
                    key={extra.key}
                    className={
                      extra.active
                        ? 'flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700'
                        : 'flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground line-through'
                    }
                  >
                    <Icon className="h-3 w-3" />
                    {extra.label}
                  </span>
                )
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              <MessageSquare className="h-3.5 w-3.5 text-accent" />
              Special requests
            </p>
            <p className="rounded-xl bg-ivory p-3 text-sm leading-6 text-muted-foreground">
              {booking.specialRequests || 'No special requests were provided.'}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-navy p-4 text-ivory">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-champagne">
                Reservation total
              </p>
              <p className="mt-1 text-xs text-ivory/55">
                Confirmed with taxes and enhancements
              </p>
            </div>
            <p className="font-serif text-2xl font-semibold">
              {formatCurrencyDetailed(booking.totalPrice)}
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            {booking.status !== 'cancelled' ? (
              <Button
                variant="ghost"
                disabled={busy}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={() => onStatusChange('cancelled')}
              >
                <X className="mr-1.5 h-4 w-4" />
                Cancel booking
              </Button>
            ) : null}
            {booking.status === 'pending' ? (
              <Button
                variant="emerald"
                disabled={busy}
                onClick={() => onStatusChange('confirmed')}
              >
                <Check className="mr-1.5 h-4 w-4" />
                Confirm stay
              </Button>
            ) : null}
          </div>

          <Badge variant="secondary" className="w-full justify-center py-1.5 text-[10px]">
            Created {new Date(booking.createdAt).toLocaleString('en-US')}
          </Badge>
        </div>
      </DialogContent>
    </Dialog>
  )
}


