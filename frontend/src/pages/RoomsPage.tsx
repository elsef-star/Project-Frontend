import { useState } from 'react'
import {
  ArrowRight,
  ArrowLeftRight,
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  Filter,
  RotateCcw,
  SearchX,
  Users,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'
import { BookingConfirmationDialog } from '@/components/common/BookingConfirmationDialog'
import { LuxuryLoadingState } from '@/components/common/LuxuryLoadingState'
import { SmartImage } from '@/components/common/SmartImage'
import { RoomCard } from '@/components/rooms/RoomCard'
import { QuickViewDialog } from '@/components/rooms/QuickViewDialog'
import { RoomCompareDialog } from '@/components/rooms/RoomCompareDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  formatDate,
  isValidStay,
  normalizeStay,
  toDateInputValue,
} from '@/lib/format'
import { openDatePicker } from '@/lib/dateInput'
import { HOTEL_IMAGES } from '@/lib/images'
import { EASE_LUXE } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useSeo } from '@/hooks/useSeo'
import { useCurrency } from '@/hooks/useCurrency'
import { useSlowRequest } from '@/hooks/useSlowRequest'
import {
  useGetRoomAvailabilityQuery,
  useGetRoomsQuery,
} from '@/store/api/roomsApi'
import type { Booking, Room, RoomFilters, RoomType } from '@/types'

const roomTypes: Array<RoomType | 'All'> = [
  'All',
  'Standard',
  'Deluxe',
  'Suite',
  'Penthouse',
]

const MAX_PRICE = 1600

export function RoomsPage() {
  const { formatCurrency } = useCurrency()
  useSeo({
    title: 'Rooms & Suites',
    description:
      'Browse and compare Caspian Horizon suites in Baku with live availability, sea views, transparent rates, and instant reservations.',
    path: '/rooms',
  })

  const [searchParams] = useSearchParams()
  const initialGuests = Number(searchParams.get('guests')) || 1
  const checkIn = searchParams.get('checkIn')
  const checkOut = searchParams.get('checkOut')
  const typeParam = searchParams.get('type')
  const initialType =
    roomTypes.find((roomType) => roomType === typeParam) ?? 'All'

  const [type, setType] = useState<RoomType | 'All'>(initialType)
  const [floor, setFloor] = useState('All')
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE)
  const [guests, setGuests] = useState(Math.min(Math.max(initialGuests, 1), 6))
  const [quickViewRoom, setQuickViewRoom] = useState<Room | null>(null)
  const [quickViewOpen, setQuickViewOpen] = useState(false)
  const [compareRooms, setCompareRooms] = useState<Room[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const initialStay = normalizeStay(checkIn ?? '', checkOut ?? '')
  const [stayCheckIn, setStayCheckIn] = useState(
    checkIn || checkOut ? initialStay.checkIn : ''
  )
  const [stayCheckOut, setStayCheckOut] = useState(
    checkIn || checkOut ? initialStay.checkOut : ''
  )

  const hasDates = isValidStay(stayCheckIn, stayCheckOut)
  const { data: availability, isFetching: isAvailabilityFetching } =
    useGetRoomAvailabilityQuery(
      { checkIn: stayCheckIn, checkOut: stayCheckOut },
      { skip: !hasDates }
    )
  const availabilityById = new Map(
    (availability ?? []).map((room) => [room._id, room.isAvailable])
  )

  const filters: RoomFilters = {
    type: type === 'All' ? undefined : type,
    floor: floor === 'All' ? undefined : Number(floor),
    maxPrice: maxPrice < MAX_PRICE ? maxPrice : undefined,
    capacity: guests > 1 ? guests : undefined,
  }

  const { data: rooms, isLoading, isFetching, isError, refetch } =
    useGetRoomsQuery(filters)
  const isSlow = useSlowRequest(isLoading, 3000)

  const resetFilters = () => {
    setType('All')
    setFloor('All')
    setMaxPrice(MAX_PRICE)
    setGuests(1)
  }

  const openQuickView = (room: Room) => {
    setQuickViewRoom(room)
    setQuickViewOpen(true)
  }

  const toggleCompare = (room: Room) => {
    setCompareRooms((current) => {
      const exists = current.some((item) => item._id === room._id)

      if (exists) {
        return current.filter((item) => item._id !== room._id)
      }

      if (current.length >= 3) {
        return current
      }

      return [...current, room]
    })
  }

  const removeCompare = (roomId: string) => {
    setCompareRooms((current) => current.filter((room) => room._id !== roomId))
  }

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-navy py-16 text-ivory md:py-24">
        <SmartImage
          src={HOTEL_IMAGES.coastal}
          alt=""
          loading="eager"
          containerClassName="absolute inset-0 opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/35" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_LUXE }}
          className="container relative z-10"
        >
          <Badge
            variant="outline"
            className="mb-4 border-white/25 bg-white/10 text-[10px] uppercase tracking-[0.3em] text-ivory"
          >
            Accommodations
          </Badge>
          <h1 className="font-serif text-4xl font-medium md:text-6xl">
            Rooms &amp; Suites
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ivory/70 md:text-base">
            Twelve individually composed rooms across three floors — each with its
            own light, view, and quiet luxury. Compare, preview, and reserve in a
            few considered clicks.
          </p>
          {checkIn && checkOut ? (
            <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs text-ivory/80 backdrop-blur">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-champagne" />
                {formatDate(checkIn)} — {formatDate(checkOut)}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-champagne" />
                {guests} {guests === 1 ? 'guest' : 'guests'}
              </span>
              <Link to="/floor-map" className="font-semibold text-champagne">
                View floor map
              </Link>
            </div>
          ) : null}
        </motion.div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container grid gap-8 lg:grid-cols-[285px_1fr]">
          <aside>
            <Card className="sticky top-24 border-border/70">
              <CardContent className="p-5">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-navy">
                    <Filter className="h-4 w-4 text-accent" />
                    Refine
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="h-8 px-2 text-xs text-muted-foreground"
                  >
                    <RotateCcw className="mr-1 h-3 w-3" />
                    Reset
                  </Button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2 rounded-xl border border-border bg-ivory/60 p-3">
                    <Label className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-accent" />
                      Your dates
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="date"
                        aria-label="Check-in date"
                        min={toDateInputValue(new Date())}
                        value={stayCheckIn}
                        onClick={openDatePicker}
                        onChange={(event) => {
                          const next = normalizeStay(
                            event.target.value,
                            stayCheckOut
                          )
                          setStayCheckIn(next.checkIn)
                          setStayCheckOut(next.checkOut)
                        }}
                        className="h-9 px-2 text-xs"
                      />
                      <Input
                        type="date"
                        aria-label="Check-out date"
                        min={stayCheckIn || toDateInputValue(new Date())}
                        value={stayCheckOut}
                        onClick={openDatePicker}
                        onChange={(event) => {
                          const next = normalizeStay(
                            stayCheckIn,
                            event.target.value
                          )
                          setStayCheckIn(next.checkIn)
                          setStayCheckOut(next.checkOut)
                        }}
                        className="h-9 px-2 text-xs"
                      />
                    </div>
                    <p className="text-[10px] leading-4 text-muted-foreground">
                      {hasDates
                        ? isAvailabilityFetching
                          ? 'Checking live availability…'
                          : 'Live availability is shown on each suite below.'
                        : 'Add valid dates to check live room availability.'}
                    </p>
                  </div>

                  <div>
                    <Label className="mb-2 block">Room Type</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {roomTypes.map((roomType) => (
                        <button
                          key={roomType}
                          type="button"
                          onClick={() => setType(roomType)}
                          className={cn(
                            'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                            type === roomType
                              ? 'border-navy bg-navy text-ivory'
                              : 'border-border bg-white text-muted-foreground hover:border-accent/50'
                          )}
                        >
                          {roomType}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Floor</Label>
                    <Select value={floor} onValueChange={setFloor}>
                      <SelectTrigger>
                        <SelectValue placeholder="All floors" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All floors</SelectItem>
                        <SelectItem value="1">Floor 1 — Garden &amp; Standard</SelectItem>
                        <SelectItem value="2">Floor 2 — Sea View Deluxe</SelectItem>
                        <SelectItem value="3">Floor 3 — Royal Suites</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="max-price">Max Price</Label>
                      <span className="text-xs font-semibold text-navy">
                        {formatCurrency(maxPrice)}
                        {maxPrice >= MAX_PRICE ? '+' : ''}
                      </span>
                    </div>
                    <input
                      id="max-price"
                      type="range"
                      min={180}
                      max={MAX_PRICE}
                      step={10}
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(Number(event.target.value))}
                      className="h-2 w-full cursor-pointer accent-champagne"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>$180</span>
                      <span>$1,600+</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Guests</Label>
                    <Select
                      value={String(guests)}
                      onValueChange={(value) => setGuests(Number(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6].map((count) => (
                          <SelectItem key={count} value={String(count)}>
                            {count} {count === 1 ? 'guest' : 'guests'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {isLoading
                  ? 'Curating your selection…'
                  : `${rooms?.length ?? 0} ${
                      rooms?.length === 1 ? 'room' : 'rooms'
                    } available`}
                {isFetching && !isLoading ? (
                  <span className="ml-2 text-xs text-accent">Updating…</span>
                ) : null}
              </p>
              {compareRooms.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-accent"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Comparing {compareRooms.length} suite
                  {compareRooms.length === 1 ? '' : 's'}
                </button>
              ) : null}
            </div>

            {isLoading ? <LuxuryLoadingState slow={isSlow} /> : null}

            {isError ? (
              <Card>
                <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
                  <SearchX className="h-10 w-10 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    We could not retrieve our rooms right now.
                  </p>
                  <Button onClick={() => refetch()}>Try again</Button>
                </CardContent>
              </Card>
            ) : null}

            {!isLoading && !isError && rooms && rooms.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {rooms.map((room, index) => (
                  <motion.div
                    key={room._id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.55,
                      delay: Math.min(index, 5) * 0.05,
                      ease: EASE_LUXE,
                    }}
                    className="relative"
                  >
                    {hasDates && availability && !isAvailabilityFetching ? (
                      <Badge
                        variant={
                          availabilityById.get(room._id) === false
                            ? 'destructive'
                            : 'success'
                        }
                        className="pointer-events-none absolute right-3 top-3 z-10 gap-1 shadow-sm"
                      >
                        {availabilityById.get(room._id) === false ? (
                          <>
                            <CalendarX2 className="h-3 w-3" />
                            Booked for selected dates
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Available
                          </>
                        )}
                      </Badge>
                    ) : null}
                    <RoomCard
                      room={room}
                      onQuickView={openQuickView}
                      onToggleCompare={toggleCompare}
                      isComparing={compareRooms.some(
                        (item) => item._id === room._id
                      )}
                      compareDisabled={compareRooms.length >= 3}
                    />
                  </motion.div>
                ))}
              </div>
            ) : null}

            {!isLoading && !isError && rooms?.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
                  <SearchX className="h-10 w-10 text-muted-foreground" />
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-navy">
                      No suites match those filters
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Try widening your price range or choosing a different room type.
                    </p>
                  </div>
                  <Button onClick={resetFilters}>Clear filters</Button>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {compareRooms.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: EASE_LUXE }}
            className="fixed bottom-24 left-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-border bg-white/95 p-2.5 shadow-luxury-lg backdrop-blur sm:bottom-5 sm:left-6 sm:max-w-xl"
          >
            <div className="flex -space-x-2">
              {compareRooms.map((room) => (
                <div key={room._id} className="relative">
                  <SmartImage
                    src={room.images[0]}
                    alt={room.title}
                    containerClassName="h-12 w-12 rounded-xl border-2 border-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeCompare(room._id)}
                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-navy text-white"
                    aria-label={`Remove ${room.title}`}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-navy">
                {compareRooms.length} of 3 suites selected
              </p>
              <p className="text-[10px] text-muted-foreground">
                Add up to three for a side-by-side view.
              </p>
            </div>
            <Button variant="gold" size="sm" onClick={() => setCompareOpen(true)}>
              Compare
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <QuickViewDialog
        room={quickViewRoom}
        open={quickViewOpen}
        onOpenChange={setQuickViewOpen}
        onBooked={(booking) => {
          setConfirmedBooking(booking)
          setConfirmationOpen(true)
        }}
      />

      <RoomCompareDialog
        rooms={compareRooms}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        onRemove={removeCompare}
      />

      <BookingConfirmationDialog
        booking={confirmedBooking}
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
      />
    </div>
  )
}
