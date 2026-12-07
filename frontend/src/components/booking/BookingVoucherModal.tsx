import { CalendarDays, CheckCircle2, Printer, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDateRange } from '@/lib/format'
import { useCurrency } from '@/hooks/useCurrency'
import { buildQrMatrix } from '@/lib/qr'
import type { Booking } from '@/types'

interface BookingVoucherModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  booking: Booking | null
  guestName?: string
}

function VoucherQr({ value }: { value: string }) {
  const matrix = buildQrMatrix(value)

  return (
    <svg
      viewBox={`0 0 ${matrix.length} ${matrix.length}`}
      className="h-36 w-36 rounded-lg bg-white p-1.5"
      role="img"
      aria-label={`QR code for booking ${value}`}
      shapeRendering="crispEdges"
    >
      <title>Booking reference QR code</title>
      <desc>{value}</desc>
      {matrix.map((row, rowIndex) =>
        row.map((filled, colIndex) =>
          filled ? (
            <rect
              key={`${rowIndex}-${colIndex}`}
              x={colIndex}
              y={rowIndex}
              width={1}
              height={1}
              fill="#0B132B"
            />
          ) : null
        )
      )}
    </svg>
  )
}

export function BookingVoucherModal({
  open,
  onOpenChange,
  booking,
  guestName,
}: BookingVoucherModalProps) {
  const { formatCurrencyDetailed } = useCurrency()
  if (!booking) {
    return null
  }

  const room = typeof booking.room === 'string' ? null : booking.room
  const reference = booking._id.slice(-8).toUpperCase()
  const paid = booking.paymentStatus === 'paid'
  const paymentLabel = paid
    ? `PAID â€¢â€¢â€¢â€¢ ${booking.cardLast4 ?? '4242'}`
    : 'PAY AT HOTEL'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="voucher-print max-h-[92vh] overflow-y-auto p-0 sm:max-w-3xl">
        <div className="bg-white text-navy">
          <div className="relative overflow-hidden bg-navy px-6 py-7 text-ivory sm:px-10">
            <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border border-champagne/20" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-serif text-2xl font-semibold tracking-[0.16em] text-champagne">
                  CASPIAN HORIZON
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.34em] text-ivory/55">
                  Hotel &amp; Residences Â· Baku
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-champagne/80">
                  Confirmation voucher
                </p>
                <p className="mt-1 font-mono text-lg tracking-widest text-ivory">
                  CH-{reference}
                </p>
              </div>
            </div>
          </div>

          <div className="h-1 bg-gradient-to-r from-transparent via-champagne to-transparent" />

          <div className="px-6 py-8 sm:px-10">
            <DialogHeader className="sr-only">
              <DialogTitle>Booking voucher CH-{reference}</DialogTitle>
              <DialogDescription>
                Printable confirmation voucher for your Caspian Horizon stay.
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold">
                  {booking.status === 'cancelled'
                    ? 'This reservation has been cancelled.'
                    : 'Your reservation is confirmed.'}
                </p>
                <p className="text-xs">
                  Please present this voucher and a valid photo ID at arrival.
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-8 sm:grid-cols-[1fr_auto]">
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                    Lead guest
                  </p>
                  <p className="mt-1 font-serif text-xl font-semibold">
                    {guestName ?? 'Valued Guest'}
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                      Suite
                    </p>
                    <p className="mt-1 font-semibold">
                      {room?.title ?? 'Caspian Horizon suite'}
                    </p>
                    <p className="text-xs text-navy/60">
                      {room ? `Room ${room.roomNumber} Â· Floor ${room.floor}` : 'Room assigned on arrival'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                      Stay dates
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
                      <CalendarDays className="h-4 w-4 text-accent" />
                      {formatDateRange(booking.checkIn, booking.checkOut)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                      Guests
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
                      <Users className="h-4 w-4 text-accent" />
                      {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                      Payment
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold tracking-wide">
                      {paymentLabel}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-ivory p-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-navy/60">Total paid / due</span>
                    <span className="font-serif text-2xl font-semibold">
                      {formatCurrencyDetailed(booking.totalPrice)}
                    </span>
                  </div>
                  {booking.discountAmount && booking.discountAmount > 0 ? (
                    <p className="mt-2 text-xs font-semibold text-emerald-700">
                      {booking.promoCode} applied Â· saved{' '}
                      {formatCurrencyDetailed(booking.discountAmount)}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 border-t border-border pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                <VoucherQr value={booking._id} />
                <p className="text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-navy/55">
                  Scan at arrival
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-xs text-navy/60">
              <p>Caspian Horizon Promenade, Baku 1000, Azerbaijan</p>
              <p>Check-in 14:00 Â· Check-out 12:00 Â· +994 12 555 01 20</p>
            </div>

            <div className="no-print mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              <Button variant="gold" onClick={() => window.print()}>
                <Printer className="mr-2 h-4 w-4" />
                Print / Save as PDF
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}



