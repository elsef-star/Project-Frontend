import { useState } from 'react'
import {
  CalendarDays,
  Coffee,
  Hotel,
  Loader2,
  MapPin,
  MessageSquareQuote,
  Plane,
  Printer,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ReviewDialog } from '@/components/booking/ReviewDialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SmartImage } from '@/components/common/SmartImage'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage } from '@/lib/errors'
import {
  formatDate,
  formatDateRange,
} from '@/lib/format'
import { openBookingVoucher } from '@/lib/voucher'
import { useAppSelector } from '@/store/hooks'
import { useCurrency } from '@/hooks/useCurrency'
import {
  useCancelBookingMutation,
  useGetMyBookingsQuery,
} from '@/store/api/bookingsApi'
import { useGetMyReviewsQuery } from '@/store/api/reviewsApi'
import type { Booking } from '@/types'

function extraLabels(booking: Booking) {
  const labels: Array<{ label: string; icon: typeof Coffee }> = []

  if (booking.extras.breakfast) {
    labels.push({ label: 'Breakfast', icon: Coffee })
  }

  if (booking.extras.airportTransfer) {
    labels.push({ label: 'Airport transfer', icon: Plane })
  }

  if (booking.extras.spaAccess) {
    labels.push({ label: 'Spa access', icon: Sparkles })
  }

  return labels
}

export function MyBookingsPage() {
  const { formatCurrencyDetailed } = useCurrency()
  const { data: bookings, isLoading, isError, refetch } = useGetMyBookingsQuery()
  const { data: myReviews } = useGetMyReviewsQuery()
  const [cancelBooking, { isLoading: isCancelling }] = useCancelBookingMutation()
  const [target, setTarget] = useState<Booking | null>(null)
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null)
  const user = useAppSelector((state) => state.auth.user)
  const reviewedBookingIds = new Set(myReviews?.map((review) => review.booking) ?? [])

  const handleCancel = async () => {
    if (!target) {
      return
    }

    try {
      await cancelBooking(target._id).unwrap()
      toast.success('Your reservation has been cancelled.')
      setTarget(null)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Unable to cancel this reservation right now.')
      )
    }
  }

  return (
    <div>
      <section className="border-b border-border bg-ivory">
        <div className="container py-12 md:py-16">
          <Badge variant="gold" className="mb-4">
            Guest dashboard
          </Badge>
          <h1 className="font-serif text-4xl font-semibold text-navy md:text-5xl">
            My Bookings
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            Your upcoming Caspian Horizon stays, curated extras, and reservation
            details — all in one place.
          </p>
        </div>
      </section>

      <section className="container py-10 md:py-14">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="grid gap-0 overflow-hidden rounded-2xl border bg-white md:grid-cols-[260px_1fr]"
              >
                <Skeleton className="h-56 rounded-none md:h-full" />
                <div className="space-y-4 p-6">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-20 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {isError ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <Hotel className="h-10 w-10 text-muted-foreground" />
              <p className="text-muted-foreground">
                We could not load your reservations right now.
              </p>
              <Button onClick={() => refetch()}>Try again</Button>
            </CardContent>
          </Card>
        ) : null}

        {!isLoading && !isError && bookings && bookings.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
                <CalendarDays className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h2 className="font-serif text-3xl font-semibold text-navy">
                  No stays yet
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your first Caspian Horizon escape is waiting to be discovered.
                </p>
              </div>
              <Button asChild variant="gold">
                <Link to="/rooms">Explore rooms &amp; suites</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {!isLoading && !isError && bookings && bookings.length > 0 ? (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const room = typeof booking.room === 'string' ? null : booking.room
              const extras = extraLabels(booking)
              const canCancel = booking.status !== 'cancelled'

              return (
                <Card
                  key={booking._id}
                  className="overflow-hidden border-border/70 transition-shadow hover:shadow-luxury"
                >
                  <div className="grid md:grid-cols-[250px_1fr]">
                    <div className="relative min-h-52 overflow-hidden bg-navy">
                      {room ? (
                        <SmartImage
                          src={room.images[0]}
                          alt={room.title}
                          containerClassName="absolute inset-0"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-ivory/50">
                          <Hotel className="h-10 w-10" />
                        </div>
                      )}
                      <div className="absolute left-3 top-3">
                        <StatusBadge status={booking.status} />
                      </div>
                    </div>

                    <CardContent className="p-5 md:p-6">
                      <div className="flex flex-col gap-5 lg:flex-row lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
                            {room ? `Room ${room.roomNumber}` : 'Reservation'}
                          </p>
                          <h2 className="mt-1 font-serif text-2xl font-semibold text-navy">
                            {room?.title ?? 'Caspian Horizon stay'}
                          </h2>
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                            <span className="flex items-center gap-2">
                              <CalendarDays className="h-4 w-4 text-accent" />
                              {formatDateRange(booking.checkIn, booking.checkOut)}
                            </span>
                            <span className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-accent" />
                              {booking.guests}{' '}
                              {booking.guests === 1 ? 'guest' : 'guests'}
                            </span>
                            {room ? (
                              <span className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-accent" />
                                Floor {room.floor}
                              </span>
                            ) : null}
                          </div>

                          {extras.length > 0 ? (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {extras.map((extra) => {
                                const Icon = extra.icon

                                return (
                                  <Badge
                                    key={extra.label}
                                    variant="secondary"
                                    className="gap-1.5 font-medium"
                                  >
                                    <Icon className="h-3 w-3" />
                                    {extra.label}
                                  </Badge>
                                )
                              })}
                            </div>
                          ) : (
                            <p className="mt-4 text-xs text-muted-foreground">
                              No additional experiences selected.
                            </p>
                          )}

                          {booking.specialRequests ? (
                            <p className="mt-4 rounded-lg bg-ivory p-3 text-xs leading-5 text-muted-foreground">
                              <span className="font-semibold text-navy">
                                Special request:
                              </span>{' '}
                              {booking.specialRequests}
                            </p>
                          ) : null}

                          <p className="mt-4 text-xs text-muted-foreground">
                            Booked {formatDate(booking.createdAt)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-start justify-between gap-4 border-t border-border pt-4 lg:w-44 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                              Total
                            </p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-navy">
                              {formatCurrencyDetailed(booking.totalPrice)}
                            </p>
                          </div>
                          <div className="flex w-full flex-col gap-2">
                            {room ? (
                              <Button asChild variant="outline" size="sm" className="w-full">
                                <Link to={`/rooms/${room._id}`}>View suite</Link>
                              </Button>
                            ) : null}
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full"
                              onClick={() =>
                                openBookingVoucher({
                                  booking,
                                  guestName: user?.name,
                                })
                              }
                            >
                              <Printer className="mr-2 h-4 w-4" />
                              View &amp; Print Voucher
                            </Button>
                            {booking.status === 'confirmed' ? (
                              reviewedBookingIds.has(booking._id) ? (
                                <Badge variant="success" className="justify-center">
                                  Review published
                                </Badge>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="w-full"
                                  onClick={() => setReviewTarget(booking)}
                                >
                                  <MessageSquareQuote className="mr-2 h-4 w-4" />
                                  Leave a review
                                </Button>
                              )
                            ) : null}
                            {canCancel ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-full text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                onClick={() => setTarget(booking)}
                              >
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancel Booking
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : null}
      </section>

      <ConfirmDialog
        open={Boolean(target)}
        onOpenChange={(open) => {
          if (!open && !isCancelling) {
            setTarget(null)
          }
        }}
        title="Cancel this reservation?"
        description={
          target
            ? `Your stay from ${formatDate(target.checkIn)} to ${formatDate(
                target.checkOut
              )} will be cancelled. This cannot be undone.`
            : ''
        }
        confirmLabel="Cancel reservation"
        cancelLabel="Keep booking"
        loading={isCancelling}
        onConfirm={handleCancel}
      />

      <ReviewDialog
        booking={reviewTarget}
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setReviewTarget(null)
          }
        }}
      />

      {isCancelling ? (
        <div className="pointer-events-none fixed bottom-5 right-5 flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-semibold text-ivory shadow-luxury">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Cancelling…
        </div>
      ) : null}
    </div>
  )
}
