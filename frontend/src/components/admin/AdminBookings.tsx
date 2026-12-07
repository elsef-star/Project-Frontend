import { useState } from 'react'
import {
  Check,
  Eye,
  Loader2,
  Search,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminBookingDetailsDialog } from '@/components/admin/AdminBookingDetailsDialog'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDateRange } from '@/lib/format'
import { useCurrency } from '@/hooks/useCurrency'
import {
  useGetAllBookingsQuery,
  useUpdateBookingStatusMutation,
} from '@/store/api/bookingsApi'
import type { Booking, BookingStatus } from '@/types'

type StatusFilter = BookingStatus | 'all'

function guestLabel(booking: Booking) {
  if (typeof booking.user === 'string') {
    return { name: 'Guest', email: '' }
  }

  return { name: booking.user.name, email: booking.user.email }
}

function roomLabel(booking: Booking) {
  if (typeof booking.room === 'string') {
    return { title: 'Reserved room', number: '' }
  }

  return {
    title: booking.room.title,
    number: booking.room.roomNumber,
  }
}

export function AdminBookings() {
  const { formatCurrency } = useCurrency()
    const [filter, setFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const { data: bookings, isLoading, isError, refetch } = useGetAllBookingsQuery(
    filter === 'all' ? undefined : { status: filter }
  )
  const [updateStatus] = useUpdateBookingStatusMutation()

  const filtered = (bookings ?? []).filter((booking) => {
    const guest = guestLabel(booking)
    const room = roomLabel(booking)
    const haystack = [
      booking._id,
      guest.name,
      guest.email,
      room.title,
      room.number,
      booking.status,
    ]
      .join(' ')
      .toLowerCase()

    return haystack.includes(query.trim().toLowerCase())
  })

  const changeStatus = async (booking: Booking, status: BookingStatus) => {
    setBusyId(booking._id)

    try {
      await updateStatus({ id: booking._id, status }).unwrap()
      toast.success(
        status === 'confirmed'
          ? 'Reservation confirmed.'
          : 'Reservation cancelled.'
      )
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Unable to update this reservation.')
      )
    } finally {
      setBusyId(null)
    }
  }

  const changeDetailsStatus = async (status: BookingStatus) => {
    if (!selectedBooking) {
      return
    }

    await changeStatus(selectedBooking, status)
    setDetailsOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-navy">
            Manage Bookings
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review, confirm, and cancel guest reservations.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search guest, room, IDâ€¦"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-9 sm:w-64"
            />
          </div>
          <Select
            value={filter}
            onValueChange={(value) => setFilter(value as StatusFilter)}
          >
            <SelectTrigger className="sm:w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden border-border/70">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : null}

          {isError ? (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load reservations.
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : null}

          {!isLoading && !isError && filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No reservations match this view.
            </p>
          ) : null}

          {!isLoading && !isError && filtered.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Stay</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((booking) => {
                    const guest = guestLabel(booking)
                    const room = roomLabel(booking)
                    const busy = busyId === booking._id
                    const canConfirm = booking.status === 'pending'
                    const canCancel = booking.status !== 'cancelled'

                    return (
                      <TableRow key={booking._id}>
                        <TableCell>
                          <p className="font-semibold text-navy">{guest.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {guest.email || 'Account removed'}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                            #{booking._id.slice(-6).toUpperCase()}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium text-navy">{room.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {room.number ? `Room ${room.number}` : 'â€”'} Â·{' '}
                            {booking.guests}{' '}
                            {booking.guests === 1 ? 'guest' : 'guests'}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDateRange(booking.checkIn, booking.checkOut)}
                        </TableCell>
                        <TableCell className="font-semibold text-navy">
                          {formatCurrency(booking.totalPrice)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={booking.status} />
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="icon-sm"
                              onClick={() => {
                                setSelectedBooking(booking)
                                setDetailsOpen(true)
                              }}
                              aria-label={`View reservation ${booking._id.slice(-6)}`}
                              title="View details"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            {canConfirm ? (
                              <Button
                                variant="emerald"
                                size="sm"
                                disabled={busy}
                                onClick={() => changeStatus(booking, 'confirmed')}
                              >
                                {busy ? (
                                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="mr-1.5 h-3.5 w-3.5" />
                                )}
                                Confirm
                              </Button>
                            ) : null}
                            {canCancel ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={busy}
                                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                onClick={() => changeStatus(booking, 'cancelled')}
                              >
                                {busy ? (
                                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <X className="mr-1.5 h-3.5 w-3.5" />
                                )}
                                Cancel
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">â€”</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {bookings?.length ?? 0} reservations.
      </p>

      <AdminBookingDetailsDialog
        booking={selectedBooking}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        busy={busyId === selectedBooking?._id}
        onStatusChange={changeDetailsStatus}
      />
    </div>
  )
}




