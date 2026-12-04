import type { Booking } from '@/types'

export const OPEN_BOOKING_VOUCHER_EVENT = 'caspian:open-booking-voucher'

export interface BookingVoucherDetail {
  booking: Booking
  guestName?: string
}

export function openBookingVoucher(detail: BookingVoucherDetail): void {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(
    new CustomEvent<BookingVoucherDetail>(OPEN_BOOKING_VOUCHER_EVENT, {
      detail,
    })
  )
}
