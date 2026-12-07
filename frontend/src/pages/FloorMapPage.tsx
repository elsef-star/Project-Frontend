import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Box,
  CalendarDays,
  CheckCircle2,
  Crown,
  LayoutGrid,
  Lock,
  RotateCcw,
  Sparkles,
  Trees,
  Users,
  Waves,
} from 'lucide-react'
import { toast } from 'sonner'
import { useSearchParams } from 'react-router-dom'
import {
  ArchitecturalFloorPlan,
  type BlueprintHighlight,
  type BlueprintViewMode,
} from '@/components/booking/ArchitecturalFloorPlan'
import { BookingForm } from '@/components/booking/BookingForm'
import { BookingConfirmationDialog } from '@/components/common/BookingConfirmationDialog'
import { useSlowRequest } from '@/hooks/useSlowRequest'
import { LuxuryLoadingState } from '@/components/common/LuxuryLoadingState'
import { SmartImage } from '@/components/common/SmartImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  formatDate,
  getDefaultStay,
  isValidStay,
  normalizeStay,
  toDateInputValue,
} from '@/lib/format'
import { openDatePicker } from '@/lib/dateInput'
import { useCurrency } from '@/hooks/useCurrency'
import { EASE_LUXE } from '@/lib/motion'
import { cn } from '@/lib/utils'
import {
  useGetBookedDatesQuery,
  useGetRoomAvailabilityQuery,
} from '@/store/api/roomsApi'
import type { Booking, RoomWithAvailability } from '@/types'

const FLOORS = [
  {
    value: '1',
    label: 'Floor 1',
    subtitle: 'Garden & Standard',
    description:
      'Ground-floor calm with direct garden access, morning light, and the quietest standard rooms in the house.',
    icon: Trees,
  },
  {
    value: '2',
    label: 'Floor 2',
    subtitle: 'Sea View Deluxe',
    description:
      'Elevated sea-facing deluxe rooms with private terraces, sunset views, and deep soaking tubs.',
    icon: Waves,
  },
  {
    value: '3',
    label: 'Floor 3',
    subtitle: 'Royal Suites & Penthouse',
    description:
      'Our finest residences — grand suites, butler service, and the two-bedroom Presidential Penthouse.',
    icon: Crown,
  },
]

const VIEW_OPTIONS = [
  { value: '2d', label: '2D Blueprint', icon: LayoutGrid },
  { value: '3d', label: '3D Isometric', icon: Box },
] as const

const HIGHLIGHT_OPTIONS = [
  { value: 'all', label: 'All Rooms' },
  { value: 'available', label: 'Available Only' },
  { value: 'sea-view', label: 'Sea View' },
  { value: 'suites', label: 'Suites & Penthouse' },
] as const

export function FloorMapPage() {
  const [searchParams] = useSearchParams()
  const { formatCurrency } = useCurrency()
  const defaults = getDefaultStay()
  const initialStay = normalizeStay(
    searchParams.get('checkIn') ?? defaults.checkIn,
    searchParams.get('checkOut') ?? defaults.checkOut
  )
  const [checkIn, setCheckIn] = useState(initialStay.checkIn)
  const [checkOut, setCheckOut] = useState(initialStay.checkOut)
  const [guests, setGuests] = useState(
    Math.max(1, Number(searchParams.get('guests')) || 2)
  )
  const [activeFloor, setActiveFloor] = useState('1')
  const [viewMode, setViewMode] = useState<BlueprintViewMode>('2d')
  const [highlight, setHighlight] = useState<BlueprintHighlight>('all')
  const [selectedRoom, setSelectedRoom] =
    useState<RoomWithAvailability | null>(null)
  const { data: selectedBookedDates } = useGetBookedDatesQuery(
    selectedRoom?._id ?? '',
    { skip: !selectedRoom }
  )
  const [sheetOpen, setSheetOpen] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)
  const [confirmationOpen, setConfirmationOpen] = useState(false)

  const validStay = isValidStay(checkIn, checkOut)
  const {
    data: rooms,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetRoomAvailabilityQuery(
    { checkIn, checkOut },
    { skip: !validStay }
  )
  const isSlow = useSlowRequest(isLoading, 3000)

  const today = toDateInputValue(new Date())
  const activeFloorConfig = FLOORS.find((floor) => floor.value === activeFloor) ?? FLOORS[0]
  const floorRooms =
    rooms?.filter((room) => room.floor === Number(activeFloorConfig.value)) ?? []
  const floorSummaries = FLOORS.map((floor) => {
    const list = rooms?.filter((room) => room.floor === Number(floor.value)) ?? []
    return {
      ...floor,
      total: list.length,
      available: list.filter((room) => room.isAvailable).length,
    }
  })
  const ActiveFloorIcon = activeFloorConfig.icon

  const updateCheckIn = (value: string) => {
    const next = normalizeStay(value, checkOut)
    setCheckIn(next.checkIn)
    setCheckOut(next.checkOut)
    setSheetOpen(false)
  }

  const updateCheckOut = (value: string) => {
    const next = normalizeStay(checkIn, value)
    setCheckIn(next.checkIn)
    setCheckOut(next.checkOut)
    setSheetOpen(false)
  }

  const updateGuests = (value: number) => {
    setGuests(Number.isNaN(value) ? 1 : Math.max(1, value))
    setSheetOpen(false)
  }

  const resetDates = () => {
    const next = getDefaultStay()
    setCheckIn(next.checkIn)
    setCheckOut(next.checkOut)
    setGuests(2)
    setSheetOpen(false)
  }

  const openRoom = (room: RoomWithAvailability) => {
    if (!room.isAvailable) {
      toast.error('This room is already reserved for the selected dates.')
      return
    }

    setSelectedRoom(room)
    setSheetOpen(true)
  }

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-navy py-16 text-ivory md:py-20">
        <div className="absolute inset-0 arch-grid opacity-30" />
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-champagne/20 blur-3xl" />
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
            Signature feature
          </Badge>
          <h1 className="font-serif text-4xl font-medium md:text-5xl">
            Interactive Floor Map
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ivory/70 md:text-base">
            Explore the hotel in real time. Choose your dates, walk the floors,
            hover for a closer look, and reserve an available room the moment
            you find it.
          </p>
        </motion.div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container">
          <Card className="border-border/70 bg-white shadow-luxury">
            <CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_1fr_0.7fr_auto] md:items-end">
              <div className="space-y-2">
                <Label htmlFor="map-check-in" className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-accent" />
                  Check-in
                </Label>
                <input
                  id="map-check-in"
                  type="date"
                  min={today}
                  value={checkIn}
                  onClick={openDatePicker}
                  onChange={(event) => updateCheckIn(event.target.value)}
                  className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="map-check-out" className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-accent" />
                  Check-out
                </Label>
                <input
                  id="map-check-out"
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onClick={openDatePicker}
                  onChange={(event) => updateCheckOut(event.target.value)}
                  className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="map-guests" className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-accent" />
                  Guests
                </Label>
                <input
                  id="map-guests"
                  type="number"
                  min={1}
                  max={6}
                  value={guests}
                  onChange={(event) => updateGuests(Number(event.target.value))}
                  className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <Button variant="outline" onClick={resetDates}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </CardContent>
          </Card>

          {!validStay ? (
            <Card className="mt-6 border-rose-200 bg-rose-50">
              <CardContent className="p-5 text-sm text-rose-700">
                Please choose a check-out date after your check-in date.
              </CardContent>
            </Card>
          ) : null}

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
                Live availability
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-navy">
                {formatDate(checkIn)} — {formatDate(checkOut)}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {guests} {guests === 1 ? 'guest' : 'guests'} ·{' '}
                {isFetching ? 'Refreshing availability…' : 'Updated just now'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-3 rounded-full border border-border bg-white px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  Booked
                </span>
              </div>

              <div
                role="group"
                aria-label="Floor plan view mode"
                className="flex rounded-full border border-border bg-white p-1"
              >
                {VIEW_OPTIONS.map((option) => {
                  const Icon = option.icon
                  const active = option.value === viewMode

                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setViewMode(option.value)}
                      className={cn(
                        'relative flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-4',
                        active ? 'text-ivory' : 'text-navy/60 hover:text-navy'
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="view-mode-pill"
                          className="absolute inset-0 rounded-full bg-navy"
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 30,
                          }}
                        />
                      ) : null}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-1.5 rounded-2xl border border-border bg-white p-1.5 sm:grid-cols-3">
            {floorSummaries.map((floor) => {
              const Icon = floor.icon
              const active = floor.value === activeFloor

              return (
                <button
                  key={floor.value}
                  type="button"
                  onClick={() => setActiveFloor(floor.value)}
                  className={cn(
                    'relative overflow-hidden rounded-xl px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    active ? 'text-ivory' : 'text-navy hover:bg-secondary/60'
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="floor-pill"
                      className="absolute inset-0 rounded-xl bg-navy"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  ) : null}
                  <span className="relative z-10 flex items-center gap-3 sm:flex-col sm:items-start sm:gap-1">
                    <span className="flex items-center gap-2">
                      <Icon
                        className={cn(
                          'h-4 w-4',
                          active ? 'text-champagne' : 'text-accent'
                        )}
                      />
                      <span className="text-sm font-semibold">{floor.label}</span>
                    </span>
                    <span
                      className={cn(
                        'text-[10px] font-medium sm:text-xs',
                        active ? 'text-ivory/65' : 'text-muted-foreground'
                      )}
                    >
                      {floor.subtitle}
                    </span>
                    <span
                      className={cn(
                        'ml-auto rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider sm:ml-0',
                        active
                          ? 'bg-emerald-400/20 text-emerald-200'
                          : 'bg-emerald-50 text-emerald-700'
                      )}
                    >
                      {floor.available} of {floor.total} Available
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Highlight
            </span>
            {HIGHLIGHT_OPTIONS.map((option) => {
              const active = option.value === highlight

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setHighlight(option.value)}
                  className={cn(
                    'relative rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    active
                      ? 'border-navy text-ivory'
                      : 'border-border bg-white text-navy/70 hover:border-accent/50'
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="highlight-pill"
                      className="absolute inset-0 rounded-full bg-navy"
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  ) : null}
                  <span className="relative z-10">{option.label}</span>
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeFloor}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              className="mt-5 min-w-0 max-w-full"
            >
              <div className="max-w-full overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
                <div className="border-b border-border bg-ivory/70 p-5 md:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-champagne">
                        <ActiveFloorIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-serif text-2xl font-semibold text-navy">
                          {activeFloorConfig.label} — {activeFloorConfig.subtitle}
                        </h3>
                        <p className="mt-0.5 max-w-3xl text-sm text-muted-foreground">
                          {activeFloorConfig.description}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center">
                      <p className="text-lg font-semibold text-emerald-700">
                        {floorRooms.filter((room) => room.isAvailable).length} /{' '}
                        {floorRooms.length}
                      </p>
                      <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-700/70">
                        Available now
                      </p>
                    </div>
                  </div>
                </div>

                <div className="arch-grid relative max-w-full overflow-hidden p-3 md:p-6">
                  {isLoading ? <LuxuryLoadingState compact slow={isSlow} /> : null}

                  {isError ? (
                    <div className="flex flex-col items-center gap-4 py-20 text-center">
                      <p className="text-sm text-muted-foreground">
                        We could not load live availability.
                      </p>
                      <Button onClick={() => refetch()}>Try again</Button>
                    </div>
                  ) : null}

                  {!isLoading && !isError && floorRooms.length > 0 ? (
                    <ArchitecturalFloorPlan
                      rooms={floorRooms}
                      viewMode={viewMode}
                      highlight={highlight}
                      selectedRoomId={sheetOpen ? selectedRoom?._id : undefined}
                      floor={Number(activeFloor)}
                      onRoomSelect={openRoom}
                    />
                  ) : null}

                  {!isLoading && !isError && floorRooms.length === 0 ? (
                    <div className="my-16 rounded-xl border border-dashed border-border bg-white/60 p-10 text-center">
                      <Crown className="mx-auto h-8 w-8 text-muted-foreground/50" />
                      <p className="mt-3 text-sm text-muted-foreground">
                        No rooms are listed on this floor.
                      </p>
                    </div>
                  ) : null}

                  <div className="mt-2 flex flex-wrap items-center justify-center gap-5 border-t border-border/70 pt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full border-2 border-emerald-400 bg-emerald-100" />
                      Available
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full border-2 border-rose-300 bg-rose-100" />
                      Booked for selected dates
                    </span>
                    <span className="hidden items-center gap-2 sm:flex">
                      <Lock className="h-3.5 w-3.5" />
                      Hover to preview, tap to reserve
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto bg-ivory p-0 sm:max-w-xl"
        >
          {selectedRoom ? (
            <div>
              <div className="relative aspect-[16/9] overflow-hidden">
                <SmartImage
                  src={selectedRoom.images[0]}
                  alt={selectedRoom.title}
                  containerClassName="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-ivory">
                  <div className="mb-2 flex gap-2">
                    <Badge className="bg-white/90 text-navy">
                      Room {selectedRoom.roomNumber}
                    </Badge>
                    <Badge variant="gold">{selectedRoom.type}</Badge>
                  </div>
                  <SheetTitle className="text-ivory">
                    {selectedRoom.title}
                  </SheetTitle>
                  <SheetDescription className="text-ivory/75">
                    Floor {selectedRoom.floor} · {selectedRoom.sizeSqm} m² · Sleeps{' '}
                    {selectedRoom.capacity}
                  </SheetDescription>
                </div>
              </div>

              <div className="space-y-6 p-5 sm:p-6">
                <p className="text-sm leading-7 text-muted-foreground">
                  {selectedRoom.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedRoom.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-navy/70"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-xl bg-navy p-4 text-ivory">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-champagne">
                      Rate
                    </p>
                    <p className="mt-1 font-serif text-2xl">
                      {formatCurrency(selectedRoom.pricePerNight)}{' '}
                      <span className="font-sans text-xs font-medium text-ivory/60">
                        / night
                      </span>
                    </p>
                  </div>
                  <Badge variant="success" className="gap-1.5">
                    <CheckCircle2 className="h-3 w-3" />
                    Available
                  </Badge>
                </div>

                <div className="border-t border-border pt-5">
                  <BookingForm
                    room={selectedRoom}
                    checkIn={checkIn}
                    checkOut={checkOut}
                    guests={guests}
                    onCheckInChange={updateCheckIn}
                    onCheckOutChange={updateCheckOut}
                    onGuestsChange={updateGuests}
                    showDateFields={false}
                    bookedDates={selectedBookedDates ?? []}
                    onBooked={(booking) => {
                      setSheetOpen(false)
                      setConfirmedBooking(booking)
                      setConfirmationOpen(true)
                    }}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      <BookingConfirmationDialog
        booking={confirmedBooking}
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
      />
    </div>
  )
}
