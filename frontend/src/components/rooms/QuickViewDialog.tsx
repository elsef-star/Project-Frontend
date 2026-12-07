import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BedDouble,
  Check,
  Eye,
  Expand,
  Maximize,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { BookingForm } from '@/components/booking/BookingForm'
import { ImageLightbox } from '@/components/common/ImageLightbox'
import { SmartImage } from '@/components/common/SmartImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { getDefaultStay } from '@/lib/format'
import { useCurrency } from '@/hooks/useCurrency'
import { ROOM_FALLBACK_IMAGE } from '@/lib/images'
import { EASE_LUXE } from '@/lib/motion'
import { getGalleryLabel, getRoomFacts } from '@/lib/roomFacts'
import { useGetBookedDatesQuery } from '@/store/api/roomsApi'
import type { Booking, Room } from '@/types'

interface QuickViewDialogProps {
  room: Room | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onBooked?: (booking: Booking) => void
}

export function QuickViewDialog({
  room,
  open,
  onOpenChange,
  onBooked,
}: QuickViewDialogProps) {
  const { formatCurrency } = useCurrency()
  const defaults = getDefaultStay()
  const { data: bookedDates } = useGetBookedDatesQuery(room?._id ?? '', {
    skip: !room?._id,
  })
  const [activeImage, setActiveImage] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [checkIn, setCheckIn] = useState(defaults.checkIn)
  const [checkOut, setCheckOut] = useState(defaults.checkOut)
  const [guests, setGuests] = useState(2)

  useEffect(() => {
    if (room) {
      setActiveImage(0)
      setGuests(Math.min(2, room.capacity))
    }
  }, [room])

  if (!room) {
    return null
  }

  const gallery =
    room.images.length > 0 ? room.images : [ROOM_FALLBACK_IMAGE]
  const mainImage = gallery[activeImage] ?? gallery[0]
  const facts = getRoomFacts(room)

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto p-0">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="bg-navy p-4 sm:p-5 lg:sticky lg:top-0 lg:self-start">
              <div className="group relative overflow-hidden rounded-xl bg-navy">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={mainImage}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE_LUXE }}
                    className="aspect-[4/3] w-full"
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
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-navy/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ivory backdrop-blur transition hover:border-champagne hover:text-champagne"
                >
                  <Expand className="h-3.5 w-3.5" />
                  View gallery
                </button>
              </div>

              {gallery.length > 1 ? (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {gallery.slice(0, 4).map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={`relative overflow-hidden rounded-lg border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
                        activeImage === index
                          ? 'border-champagne'
                          : 'border-transparent opacity-55 hover:opacity-100'
                      }`}
                    >
                      <SmartImage
                        src={image}
                        alt={`${room.title} â€” ${getGalleryLabel(room, index)}`}
                        containerClassName="aspect-[4/3] w-full"
                      />
                      <span className="absolute inset-x-1 bottom-1 truncate rounded bg-navy/75 px-1 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-ivory">
                        {getGalleryLabel(room, index)}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="p-5 sm:p-7">
              <DialogTitle className="text-3xl">{room.title}</DialogTitle>
              <DialogDescription className="sr-only">
                Quick preview and instant booking for {room.title}
              </DialogDescription>

              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="gold">Floor {room.floor}</Badge>
                <Badge variant="secondary">{room.type}</Badge>
                <Badge variant="outline">Room {room.roomNumber}</Badge>
                <Badge variant="success" className="gap-1">
                  <Check className="h-3 w-3" />
                  Available
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-muted-foreground sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4 shrink-0 text-accent" />
                  {facts.bedConfiguration}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 shrink-0 text-accent" />
                  {facts.occupancy}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4 shrink-0 text-accent" />
                  {facts.viewType}
                </span>
                <span className="flex items-center gap-1.5">
                  <Maximize className="h-4 w-4 shrink-0 text-accent" />
                  {facts.size}
                </span>
              </div>

              <p className="mt-5 text-sm leading-7 text-muted-foreground">
                {room.description}
              </p>

              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-navy">
                  Included comforts
                </p>
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {room.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-end justify-between rounded-xl bg-ivory p-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                    From
                  </p>
                  <p className="font-serif text-3xl font-semibold text-navy">
                    {formatCurrency(room.pricePerNight)}
                    <span className="ml-1 font-sans text-xs font-medium text-muted-foreground">
                      / night
                    </span>
                  </p>
                </div>
                <Button asChild variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
                  <Link to={`/rooms/${room._id}`}>Full details</Link>
                </Button>
              </div>

              <div className="mt-6 border-t border-border pt-5">
                <p className="mb-3 font-serif text-xl font-semibold text-navy">
                  Instant reservation
                </p>
                <BookingForm
                  room={room}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  guests={guests}
                  onCheckInChange={setCheckIn}
                  onCheckOutChange={setCheckOut}
                  onGuestsChange={setGuests}
                  bookedDates={bookedDates ?? []}
                  onBooked={(booking) => {
                    onOpenChange(false)
                    onBooked?.(booking)
                  }}
                />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ImageLightbox
        images={gallery}
        alt={room.title}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        initialIndex={activeImage}
      />
    </>
  )
}



