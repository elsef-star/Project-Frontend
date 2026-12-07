import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  BadgeCheck,
  BedDouble,
  CalendarX2,
  Check,
  Eye,
  Expand,
  Maximize,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { BookingForm } from '@/components/booking/BookingForm'
import { BookingConfirmationDialog } from '@/components/common/BookingConfirmationDialog'
import { ImageLightbox } from '@/components/common/ImageLightbox'
import { SmartImage } from '@/components/common/SmartImage'
import { RoomReviews } from '@/components/rooms/RoomReviews'
import { WishlistButton } from '@/components/rooms/WishlistButton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  formatDateRange,
  getDefaultStay,
} from '@/lib/format'
import { useSeo } from '@/hooks/useSeo'
import { useCurrency } from '@/hooks/useCurrency'
import { ROOM_FALLBACK_IMAGE } from '@/lib/images'
import {
  EASE_LUXE,
  fadeUp,
  staggerContainer,
  viewportOnce,
} from '@/lib/motion'
import {
  getGalleryLabel,
  getRoomFacts,
  ROOM_PERKS,
} from '@/lib/roomFacts'
import { useGetBookedDatesQuery, useGetRoomQuery } from '@/store/api/roomsApi'
import type { Booking } from '@/types'

export function RoomDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { formatCurrency } = useCurrency()
  const { data: room, isLoading, isError, refetch } = useGetRoomQuery(id ?? '', {
    skip: !id,
  })
  useSeo({
    title: room?.title ?? 'Rooms & Suites',
    description:
      'Explore suite details, live availability, verified guest reviews, and transparent rates at Caspian Horizon Hotel in Baku.',
    path: `/rooms/${id ?? ''}`,
  })

  const { data: liveBookedDates } = useGetBookedDatesQuery(id ?? '', { skip: !id })
  const bookedDates = liveBookedDates ?? room?.bookedDateRanges ?? []
  const defaults = getDefaultStay()
  const [checkIn, setCheckIn] = useState(defaults.checkIn)
  const [checkOut, setCheckOut] = useState(defaults.checkOut)
  const [guests, setGuests] = useState(2)
  const [activeImage, setActiveImage] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)
  const [confirmationOpen, setConfirmationOpen] = useState(false)

  useEffect(() => {
    setActiveImage(0)
  }, [id])

  if (isLoading) {
    return (
      <div className="container py-14">
        <Skeleton className="mb-6 h-5 w-40" />
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-6">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-[560px] w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (isError || !room) {
    return (
      <div className="container py-20">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <CalendarX2 className="h-10 w-10 text-muted-foreground" />
            <div>
              <h1 className="font-serif text-3xl font-semibold text-navy">
                Suite unavailable
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                We could not find this room. It may have been removed.
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => refetch()} variant="outline">
                Try again
              </Button>
              <Button asChild>
                <Link to="/rooms">Back to rooms</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const gallery = room.images.length > 0 ? room.images : [ROOM_FALLBACK_IMAGE]
  const mainImage = gallery[activeImage] ?? gallery[0] ?? ROOM_FALLBACK_IMAGE
  const facts = getRoomFacts(room)

  return (
    <div className="pb-20">
      <div className="container pt-8">
        <Button asChild variant="ghost" size="sm" className="mb-5 -ml-2">
          <Link to="/rooms">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to rooms &amp; suites
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
          <div>
            <div className="group relative overflow-hidden rounded-2xl bg-navy shadow-luxury">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mainImage}
                  initial={{ opacity: 0, scale: 1.015 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE_LUXE }}
                  className="aspect-[16/10] w-full"
                >
                  <SmartImage
                    src={mainImage}
                    alt={room.title}
                    loading="eager"
                    containerClassName="h-full w-full"
                  />
                </motion.div>
              </AnimatePresence>
              <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-navy/60 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ivory backdrop-blur">
                {getGalleryLabel(room, activeImage)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(activeImage)
                  setLightboxOpen(true)
                }}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-navy/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ivory opacity-100 backdrop-blur transition hover:border-champagne hover:text-champagne sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
              >
                <Expand className="h-3.5 w-3.5" />
                Open gallery
              </button>
            </div>

            {gallery.length > 1 ? (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {gallery.slice(0, 4).map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`relative overflow-hidden rounded-xl border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      activeImage === index
                        ? 'border-accent'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SmartImage
                      src={image}
                      alt={`${room.title} — ${getGalleryLabel(room, index)}`}
                      containerClassName="aspect-[4/3] w-full"
                    />
                    <span className="absolute inset-x-1 bottom-1 truncate rounded bg-navy/75 px-1 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-ivory">
                      {getGalleryLabel(room, index)}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold">Floor {room.floor}</Badge>
                <Badge variant="secondary">{room.type}</Badge>
                <Badge variant="outline">Room {room.roomNumber}</Badge>
                {room.isFeatured ? (
                  <Badge variant="gold">
                    <Star className="mr-1 h-3 w-3 fill-current" />
                    Featured
                  </Badge>
                ) : null}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <h1 className="font-serif text-4xl font-semibold text-navy md:text-5xl">
                  {room.title}
                </h1>
                <WishlistButton roomId={room._id} roomTitle={room.title} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-border/70 bg-white p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    <BedDouble className="h-3.5 w-3.5 text-accent" />
                    Bed
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {facts.bedConfiguration}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-white p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    <Users className="h-3.5 w-3.5 text-accent" />
                    Occupancy
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {facts.occupancy}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-white p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    <Eye className="h-3.5 w-3.5 text-accent" />
                    View
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {facts.viewType}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-white p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    <Maximize className="h-3.5 w-3.5 text-accent" />
                    Size
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {facts.size}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {ROOM_PERKS.map((perk) => (
                  <span
                    key={perk}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700"
                  >
                    <BadgeCheck className="h-3 w-3" />
                    {perk}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-baseline gap-2 text-sm text-muted-foreground">
                <span className="font-serif text-2xl font-semibold text-navy">
                  {formatCurrency(room.pricePerNight)}
                </span>
                per night
              </div>

              <div className="mt-7 border-t border-border pt-7">
                <h2 className="font-serif text-2xl font-semibold text-navy">
                  The room
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-8 text-muted-foreground md:text-base">
                  {room.description}
                </p>
              </div>

              {room.offerTitle ? (
                <div className="mt-7 rounded-2xl border border-champagne/35 bg-champagne/10 p-5">
                  <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#8a6a2f]">
                    <Sparkles className="h-4 w-4" />
                    Direct-booking offer
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-navy">
                    {room.offerTitle}
                  </h2>
                  {room.offerDescription ? (
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {room.offerDescription}
                    </p>
                  ) : null}
                  {room.offerPrice !== undefined && room.offerPrice !== null ? (
                    <p className="mt-3 text-sm font-semibold text-[#8a6a2f]">
                      From {formatCurrency(room.offerPrice)} per night
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-8">
                <h2 className="font-serif text-2xl font-semibold text-navy">
                  Amenities &amp; comforts
                </h2>
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewportOnce}
                  variants={staggerContainer}
                  className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3"
                >
                  {room.amenities.map((amenity) => (
                    <motion.div
                      key={amenity}
                      variants={fadeUp}
                      whileHover={{ y: -3 }}
                      className="flex items-center gap-2 rounded-xl border border-border/70 bg-white p-3 text-sm font-medium text-navy/80"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <Check className="h-3 w-3" />
                      </span>
                      {amenity}
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              <div className="mt-8 rounded-2xl border border-border bg-ivory p-5">
                <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-navy">
                  <CalendarX2 className="h-5 w-5 text-accent" />
                  Booked dates
                </h2>
                {room.bookedDateRanges.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {room.bookedDateRanges.map((range, index) => (
                      <div
                        key={`${range.checkIn}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm"
                      >
                        <span className="font-medium text-navy/80">
                          {formatDateRange(range.checkIn, range.checkOut)}
                        </span>
                        <Badge variant={range.status === 'confirmed' ? 'success' : 'warning'}>
                          {range.status}
                        </Badge>
                      </div>
                    ))}
                    <p className="pt-1 text-xs text-muted-foreground">
                      Live availability is re-checked on the server when you reserve.
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No active reservations for this room. It is ready for your stay.
                  </p>
                )}
              </div>

              <RoomReviews key={room._id} roomId={room._id} />
            </div>
          </div>

          <aside className="lg:sticky lg:top-24">
            <Card className="border-border/70 shadow-luxury">
              <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
                      Reserve this suite
                    </p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-navy">
                      {formatCurrency(room.pricePerNight)}
                      <span className="ml-1 font-sans text-xs font-medium text-muted-foreground">
                        / night
                      </span>
                    </p>
                  </div>
                  <Badge variant="success">Available</Badge>
                </div>
                <BookingForm
                  room={room}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  guests={guests}
                  onCheckInChange={setCheckIn}
                  onCheckOutChange={setCheckOut}
                  onGuestsChange={setGuests}
                  bookedDates={bookedDates}
                  onBooked={(booking) => {
                    setConfirmedBooking(booking)
                    setConfirmationOpen(true)
                  }}
                />

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-[11px] leading-5 text-emerald-800">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  Best rate guaranteed when you reserve directly. No payment is
                  taken today.
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      <ImageLightbox
        images={gallery}
        alt={room.title}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        initialIndex={lightboxIndex}
      />

      <BookingConfirmationDialog
        booking={confirmedBooking}
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
      />
    </div>
  )
}
