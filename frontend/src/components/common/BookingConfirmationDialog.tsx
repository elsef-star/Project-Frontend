import { motion } from 'framer-motion'
import { CalendarDays, Check, Copy, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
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
import type { Booking } from '@/types'

interface BookingConfirmationDialogProps {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BookingConfirmationDialog({
  booking,
  open,
  onOpenChange,
}: BookingConfirmationDialogProps) {
  const { formatCurrencyDetailed } = useCurrency()
  const reference = booking
    ? `#CH-${booking._id.slice(-5).toUpperCase()}`
    : '#CH-PENDING'

  const roomTitle =
    booking && typeof booking.room !== 'string'
      ? `${booking.room.title} Â· Room ${booking.room.roomNumber}`
      : 'Caspian Horizon suite'
  const instantlyConfirmed =
    booking?.status === 'confirmed' && booking.paymentStatus === 'paid'

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(reference)
      toast.success('Booking reference copied.')
    } catch {
      toast.error('Could not copy the reference.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden p-0">
        <div className="relative overflow-hidden bg-navy px-6 pb-8 pt-9 text-center text-ivory">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-champagne/20 blur-2xl" />
          <motion.span
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.08 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-champagne/40 bg-champagne/15 text-champagne"
          >
            <Check className="h-8 w-8" strokeWidth={2.5} />
          </motion.span>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.32em] text-champagne">
            {instantlyConfirmed ? 'Reservation confirmed' : 'Reservation received'}
          </p>
          <DialogTitle className="mt-2 font-serif text-3xl text-ivory">
            {instantlyConfirmed
              ? 'Your escape is confirmed'
              : 'Your escape is requested'}
          </DialogTitle>
          <DialogDescription className="mx-auto mt-2 max-w-xs text-sm leading-6 text-ivory/65">
            {instantlyConfirmed
              ? 'Your suite is reserved and your voucher is ready. We look forward to welcoming you.'
              : 'Our concierge team will confirm your suite shortly. Your stay details are saved to your account.'}
          </DialogDescription>
        </div>

        <div className="space-y-4 p-6">
          <button
            type="button"
            onClick={copyReference}
            className="flex w-full items-center justify-between rounded-xl border border-dashed border-accent/50 bg-secondary/60 px-4 py-3 text-left transition hover:border-accent"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Booking reference
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold text-navy">{reference}</p>
            </div>
            <Copy className="h-4 w-4 text-accent" />
          </button>

          {booking ? (
            <div className="space-y-2 text-sm">
              <p className="font-serif text-lg font-semibold text-navy">{roomTitle}</p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <CalendarDays className="h-4 w-4 text-accent" />
                {formatDateRange(booking.checkIn, booking.checkOut)}
              </p>
              <div className="flex items-center justify-between pt-2">
                <Badge
                  variant={instantlyConfirmed ? 'success' : 'warning'}
                  className="capitalize"
                >
                  {booking.status}
                </Badge>
                <span className="font-serif text-xl font-semibold text-navy">
                  {formatCurrencyDetailed(booking.totalPrice)}
                </span>
              </div>
            </div>
          ) : null}

          <div className="rounded-xl bg-ivory p-3 text-xs leading-5 text-muted-foreground">
            <Sparkles className="mb-1 h-3.5 w-3.5 text-accent" />
            A confirmation email and arrival preferences link will follow.
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="gold" onClick={() => onOpenChange(false)}>
              <Link to="/my-bookings">View in My Bookings</Link>
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Continue exploring
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}



