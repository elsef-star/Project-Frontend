import { useEffect, useState } from 'react'
import { BookingVoucherModal } from '@/components/booking/BookingVoucherModal'
import { useAppSelector } from '@/store/hooks'
import {
  OPEN_BOOKING_VOUCHER_EVENT,
  type BookingVoucherDetail,
} from '@/lib/voucher'

export function BookingVoucherListener() {
  const user = useAppSelector((state) => state.auth.user)
  const [detail, setDetail] = useState<BookingVoucherDetail | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const nextDetail = (event as CustomEvent<BookingVoucherDetail>).detail

      if (nextDetail?.booking) {
        setDetail(nextDetail)
        setOpen(true)
      }
    }

    window.addEventListener(OPEN_BOOKING_VOUCHER_EVENT, handleOpen)

    return () => {
      window.removeEventListener(OPEN_BOOKING_VOUCHER_EVENT, handleOpen)
    }
  }, [])

  return (
    <BookingVoucherModal
      open={open}
      onOpenChange={setOpen}
      booking={detail?.booking ?? null}
      guestName={detail?.guestName ?? user?.name}
    />
  )
}
