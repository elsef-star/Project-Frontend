import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Anchor,
  ArrowUpDown,
  BedDouble,
  CheckCircle2,
  Crown,
  DoorOpen,
  Lock,
  Maximize,
  Sparkles,
  Sun,
  Trees,
  Users,
  Waves,
} from 'lucide-react'
import { SmartImage } from '@/components/common/SmartImage'
import { useCurrency } from '@/hooks/useCurrency'
import { EASE_LUXE } from '@/lib/motion'
import { getRoomFacts } from '@/lib/roomFacts'
import { cn } from '@/lib/utils'
import type { RoomType, RoomWithAvailability } from '@/types'

export type BlueprintViewMode = '2d' | '3d'
export type BlueprintHighlight = 'all' | 'available' | 'sea-view' | 'suites'

interface ArchitecturalFloorPlanProps {
  rooms: RoomWithAvailability[]
  viewMode: BlueprintViewMode
  highlight: BlueprintHighlight
  selectedRoomId?: string
  floor?: number
  onRoomSelect: (room: RoomWithAvailability) => void
}

const ROOM_WEIGHT: Record<RoomType, number> = {
  Standard: 1,
  Deluxe: 1.25,
  Suite: 1.9,
  Penthouse: 2.35,
}

const ROOM_ICON = {
  Standard: DoorOpen,
  Deluxe: BedDouble,
  Suite: Sparkles,
  Penthouse: Crown,
} as const

function isSeaView(room: RoomWithAvailability): boolean {
  const { viewType } = getRoomFacts(room)
  return viewType.includes('Sea') || viewType.includes('Caspian')
}

function matchesHighlight(
  room: RoomWithAvailability,
  highlight: BlueprintHighlight
): boolean {
  if (highlight === 'all') {
    return true
  }

  if (highlight === 'available') {
    return room.isAvailable
  }

  if (highlight === 'sea-view') {
    return isSeaView(room)
  }

  return room.type === 'Suite' || room.type === 'Penthouse'
}

function sortByPrestige(rooms: RoomWithAvailability[]): RoomWithAvailability[] {
  return [...rooms].sort(
    (a, b) =>
      ROOM_WEIGHT[b.type] - ROOM_WEIGHT[a.type] ||
      a.roomNumber.localeCompare(b.roomNumber)
  )
}

function splitWestEast(rooms: RoomWithAvailability[]) {
  const west: RoomWithAvailability[] = []
  const east: RoomWithAvailability[] = []

  rooms.forEach((room, index) => {
    const number = Number(room.roomNumber)
    const isWest = Number.isFinite(number)
      ? number % 2 === 1
      : index % 2 === 0

    if (isWest) {
      west.push(room)
    } else {
      east.push(room)
    }
  })

  return { west, east }
}

interface SuiteCardProps {
  room: RoomWithAvailability
  wing: 'north' | 'south'
  dimmed: boolean
  highlighted: boolean
  selected: boolean
  onSelect: (room: RoomWithAvailability) => void
  onHover: (room: RoomWithAvailability | null) => void
}

function SuiteCard({
  room,
  wing,
  dimmed,
  highlighted,
  selected,
  onSelect,
  onHover,
}: SuiteCardProps) {
  const { formatCurrency } = useCurrency()
  const Icon = ROOM_ICON[room.type]
  const available = room.isAvailable
  const balconyFacesSea = wing === 'north' || isSeaView(room)

  return (
    <motion.button
      layout
      type="button"
      onClick={() => onSelect(room)}
      onMouseEnter={() => onHover(room)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(room)}
      onBlur={() => onHover(null)}
      aria-label={`${room.title}, room ${room.roomNumber}, ${
        available ? 'available' : 'booked for selected dates'
      }, ${formatCurrency(room.pricePerNight)} per night`}
      whileHover={available ? { y: -5, scale: 1.02 } : { scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 340, damping: 24 }}
      style={{ flexGrow: ROOM_WEIGHT[room.type] }}
      className={cn(
        'group relative h-[162px] min-w-[142px] overflow-hidden rounded-xl border text-left shadow-lg transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne',
        available
          ? 'luxury-room-available border-emerald-300/80'
          : 'border-slate-500/40 bg-slate-800',
        dimmed && 'opacity-35',
        highlighted &&
          available &&
          'border-emerald-300 shadow-[0_0_0_3px_rgba(16,185,129,0.35),0_0_34px_rgba(16,185,129,0.45)]',
        highlighted &&
          !available &&
          'border-rose-300/70 shadow-[0_0_0_2px_rgba(251,113,133,0.25)]',
        selected && 'border-champagne shadow-[0_0_0_4px_rgba(197,160,89,0.5)]'
      )}
    >
      <SmartImage
        src={room.images[0]}
        alt=""
        containerClassName="absolute inset-0"
        imageClassName="object-cover opacity-80 transition-transform duration-700 group-hover:scale-110"
      />
      <div
        className={cn(
          'absolute inset-0',
          available
            ? 'bg-gradient-to-t from-navy/95 via-navy/45 to-navy/10'
            : 'bg-gradient-to-t from-slate-950/90 via-slate-900/75 to-slate-900/55 backdrop-blur-md'
        )}
      />

      <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
        <span className="rounded-md bg-navy/80 px-2 py-1 font-serif text-lg font-semibold leading-none text-ivory backdrop-blur">
          {room.roomNumber}
        </span>
        <span
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-full',
            available ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-slate-200'
          )}
        >
          {available ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
        </span>
      </div>

      <div className="absolute right-2.5 top-2.5 flex flex-col items-end gap-1">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-champagne/90 text-navy">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <span className="rounded-full bg-navy/60 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wider text-ivory/80 backdrop-blur">
          {balconyFacesSea ? 'Sea balcony' : 'Garden balcony'}
        </span>
      </div>

      <div className="absolute inset-x-2.5 bottom-2.5">
        <p className="truncate font-serif text-sm font-semibold text-ivory">
          {room.title}
        </p>
        <div className="mt-1 flex items-end justify-between gap-2 border-t border-white/20 pt-1.5">
          <p className="font-serif text-lg font-semibold leading-none text-ivory">
            {formatCurrency(room.pricePerNight)}
          </p>
          <p className="text-[8px] font-bold uppercase tracking-wider text-ivory/65">
            {available ? 'per night' : 'reserved'}
          </p>
        </div>
      </div>
    </motion.button>
  )
}

function MobileSuiteCard({
  room,
  dimmed,
  selected,
  onSelect,
}: {
  room: RoomWithAvailability
  dimmed: boolean
  selected: boolean
  onSelect: (room: RoomWithAvailability) => void
}) {
  const { formatCurrency } = useCurrency()
  const Icon = ROOM_ICON[room.type]

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(room)}
      whileTap={{ scale: 0.98 }}
      aria-label={`${room.title}, room ${room.roomNumber}, ${
        room.isAvailable ? 'available' : 'booked for selected dates'
      }, ${formatCurrency(room.pricePerNight)} per night`}
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-xl border bg-navy text-left shadow-sm',
        room.isAvailable ? 'border-emerald-300/70' : 'border-slate-500/50',
        dimmed && 'opacity-40',
        selected && 'border-champagne ring-2 ring-champagne/50'
      )}
    >
      <div className="relative aspect-[4/3] w-full">
        <SmartImage
          src={room.images[0]}
          alt=""
          containerClassName="absolute inset-0"
          imageClassName="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" />
        <span className="absolute left-2 top-2 rounded-md bg-navy/85 px-2 py-1 font-serif text-sm font-semibold leading-none text-ivory">
          {room.roomNumber}
        </span>
        <span
          className={cn(
            'absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full',
            room.isAvailable
              ? 'bg-emerald-500 text-white'
              : 'bg-slate-600 text-slate-200'
          )}
        >
          {room.isAvailable ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
        </span>
      </div>
      <div className="space-y-1 p-2.5">
        <div className="flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 shrink-0 text-champagne" />
          <p className="truncate font-serif text-sm font-semibold text-ivory">
            {room.title}
          </p>
        </div>
        <p className="font-serif text-base font-semibold text-ivory">
          {formatCurrency(room.pricePerNight)}
        </p>
        <p
          className={cn(
            'text-[9px] font-bold uppercase tracking-wider',
            room.isAvailable ? 'text-emerald-300' : 'text-rose-300'
          )}
        >
          {room.isAvailable ? 'Available Â· tap to reserve' : 'Reserved'}
        </p>
      </div>
    </motion.button>
  )
}

function RichHoverPreview({ room }: { room: RoomWithAvailability | null }) {
  const { formatCurrency } = useCurrency()
  const facts = room ? getRoomFacts(room) : null

  return (
    <div className="mt-4 min-h-[104px]">
      <AnimatePresence mode="wait" initial={false}>
        {room && facts ? (
          <motion.div
            key={room._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_LUXE }}
            className="flex w-full items-center gap-4 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 shadow-luxury backdrop-blur-xl"
          >
            <SmartImage
              src={room.images[0]}
              alt=""
              containerClassName="h-16 w-20 shrink-0 overflow-hidden rounded-xl"
              imageClassName="object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="truncate font-serif text-lg font-semibold leading-tight text-navy">
                  {room.title}
                </p>
                <span className="rounded-full bg-champagne/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#8a6a2f]">
                  {room.type} Â· Room {room.roomNumber}
                </span>
                <p className="font-serif text-lg font-semibold text-navy">
                  {formatCurrency(room.pricePerNight)}
                  <span className="ml-1 font-sans text-[9px] font-medium text-muted-foreground">
                    / night
                  </span>
                </p>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-semibold text-navy/70">
                <span className="flex items-center gap-1.5">
                  <BedDouble className="h-3.5 w-3.5 text-accent" />
                  {facts.bedConfiguration}
                </span>
                <span className="flex items-center gap-1.5">
                  <Maximize className="h-3.5 w-3.5 text-accent" />
                  {facts.size}
                </span>
                <span className="flex items-center gap-1.5">
                  <Waves className="h-3.5 w-3.5 text-accent" />
                  {facts.viewType}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-accent" />
                  {facts.occupancy}
                </span>
              </div>
            </div>
            <div
              className={cn(
                'shrink-0 rounded-xl px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wider',
                room.isAvailable
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              )}
            >
              {room.isAvailable ? 'Click to Reserve' : 'Booked'}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty-preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-[104px] items-center justify-center rounded-2xl border border-dashed border-border bg-white/60 px-4 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground"
          >
            Hover or focus a suite to preview full specifications
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function ArchitecturalFloorPlan({
  rooms,
  viewMode,
  highlight,
  selectedRoomId,
  floor = 1,
  onRoomSelect,
}: ArchitecturalFloorPlanProps) {
  const [hoveredRoom, setHoveredRoom] =
    useState<RoomWithAvailability | null>(null)

  const sortedRooms = sortByPrestige(rooms)
  const topRooms = sortedRooms.slice(0, Math.ceil(sortedRooms.length / 2))
  const bottomRooms = sortedRooms.slice(Math.ceil(sortedRooms.length / 2))
  const topSides = splitWestEast(topRooms)
  const bottomSides = splitWestEast(bottomRooms)
  const is3d = viewMode === '3d'
  const isTopFloor = floor === 3

  const renderRooms = (items: RoomWithAvailability[], wing: 'north' | 'south') =>
    items.map((room) => (
      <SuiteCard
        key={room._id}
        room={room}
        wing={wing}
        dimmed={!matchesHighlight(room, highlight)}
        highlighted={matchesHighlight(room, highlight) && highlight !== 'all'}
        selected={selectedRoomId === room._id}
        onSelect={onRoomSelect}
        onHover={setHoveredRoom}
      />
    ))

  return (
    <div className="w-full min-w-0 max-w-full">
      <div className="hidden w-full max-w-full overflow-x-auto overscroll-x-contain pb-12 pt-6 [-webkit-overflow-scrolling:touch] sm:block [scrollbar-width:thin]">
        <div className="mx-auto w-max px-6">
          <motion.div
          animate={{
            rotateX: is3d ? 32 : 0,
            rotateZ: is3d ? -8 : 0,
            scale: is3d ? 0.9 : 1,
          }}
          transition={{ type: 'spring', stiffness: 150, damping: 22 }}
          style={{
            transformPerspective: 1400,
            transformStyle: 'preserve-3d',
          }}
          className="origin-center"
        >
          <div
            className={cn(
              'relative h-[690px] w-[1160px] overflow-hidden rounded-2xl border border-[#c9b88f]/50 bg-[#FBF8F0] transition-shadow duration-500',
              is3d
                ? 'shadow-[0_75px_100px_-40px_rgba(11,19,43,0.75)]'
                : 'shadow-luxury'
            )}
          >
            <div className="absolute inset-x-0 top-0 h-28 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(180deg,#123A63_0%,#155E75_48%,#7DD3FC_100%)]">
              <motion.div
                animate={{ x: [0, -90, 0], opacity: [0.3, 0.65, 0.3] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                className="coastal-shimmer absolute inset-0 bg-[repeating-linear-gradient(100deg,transparent_0px,transparent_18px,rgba(255,255,255,0.45)_19px,rgba(255,255,255,0.45)_21px)]"
              />
              <div className="blueprint-ocean-lines absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0px,transparent_14px,rgba(224,242,254,0.35)_15px,rgba(224,242,254,0.35)_16px)]" />
              <div className="absolute inset-y-0 left-0 w-2/3 bg-[radial-gradient(ellipse_at_42%_100%,rgba(253,224,71,0.4),transparent_62%)]" />

              <div className="relative flex h-full items-start justify-between px-7 pt-4">
                <div className="flex items-center gap-2">
                  <Waves className="h-5 w-5 text-sky-100" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-white">
                      Caspian Seafront â€” Panoramic Sea View
                    </p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-sky-100/70">
                      Shimmering water Â· Private marina Â· Golden hour reflections
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Sun className="h-5 w-5 text-amber-200" />
                  <div className="flex h-10 w-10 flex-col items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur">
                    <span className="text-[9px] font-bold leading-none">N</span>
                    <span className="mt-1 h-2.5 w-px bg-white" />
                  </div>
                </div>
              </div>

              <motion.svg
                viewBox="0 0 200 64"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-2 right-6 h-14 w-52 opacity-90"
                aria-hidden="true"
              >
                <path d="M6 56H194" stroke="#E2E8F0" strokeWidth="2" />
                {Array.from({ length: 11 }).map((_, index) => (
                  <path
                    key={index}
                    d={`M${18 + index * 15} 56V47`}
                    stroke="#E2E8F0"
                    strokeWidth="2"
                  />
                ))}
                <path d="M38 42H96L86 52H50Z" fill="#F8FAFC" />
                <path d="M68 42V18L94 42Z" fill="#C5A059" />
                <path d="M120 46H166L158 53H130Z" fill="#E2E8F0" />
                <path d="M143 46V26L164 46Z" fill="#F8FAFC" />
              </motion.svg>
            </div>

            <div className="absolute left-8 top-28 bottom-24 w-5 border-x border-[#c9b88f]/40 bg-[linear-gradient(90deg,rgba(255,255,255,0.95),rgba(232,226,210,0.95))]" />
            <div className="absolute right-8 top-28 bottom-24 w-5 border-x border-[#c9b88f]/40 bg-[linear-gradient(90deg,rgba(255,255,255,0.95),rgba(232,226,210,0.95))]" />

            <div className="absolute inset-x-14 top-28 bottom-24 grid grid-cols-2 grid-rows-[190px_102px_190px] gap-x-6">
              <div className="col-start-1 row-start-1 flex gap-2.5">
                {renderRooms(topSides.west, 'north')}
              </div>
              <div className="col-start-2 row-start-1 flex gap-2.5">
                {renderRooms(topSides.east, 'north')}
              </div>

              <div className="relative col-span-2 row-start-2 flex h-full items-center justify-between gap-3 border-y border-[#c9b88f]/50 bg-[linear-gradient(180deg,#FFFDF8,#EAE4D5_55%,#FFFDF8)] px-2">
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#a39169]/60" />
                <div className="relative flex items-center gap-2 rounded-xl border border-[#c9b88f]/50 bg-white/90 px-3 py-2 shadow-sm">
                  <Anchor className="h-5 w-5 text-accent" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-navy">
                      Grand Marble Lounge
                    </p>
                    <p className="text-[8px] text-muted-foreground">
                      Arrival &amp; concierge
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/90 px-3 py-2 shadow-sm">
                  <ArrowUpDown className="h-5 w-5 text-sky-700" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-navy">
                      Panoramic Elevators &amp; Atrium
                    </p>
                    <p className="text-[8px] text-muted-foreground">
                      Glass lift Â· live movement
                    </p>
                  </div>
                  <motion.span
                    animate={{
                      opacity: [0.35, 1, 0.35],
                      scale: [0.85, 1.15, 0.85],
                    }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="ml-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"
                  />
                </div>

                <div
                  className={cn(
                    'relative flex items-center gap-2 rounded-xl border px-3 py-2',
                    isTopFloor
                      ? 'border-sky-300 bg-sky-50/90'
                      : 'border-champagne/50 bg-champagne/15'
                  )}
                >
                  {isTopFloor ? (
                    <Waves className="h-5 w-5 text-sky-700" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-[#8a6a2f]" />
                  )}
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-navy">
                      {isTopFloor ? 'Rooftop Infinity Terrace' : 'Sky Lounge / Terrace'}
                    </p>
                    <p className="text-[8px] text-muted-foreground">
                      {isTopFloor ? 'Floor 3 Â· sea level edge' : 'East end'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-start-1 row-start-3 flex gap-2.5">
                {renderRooms(bottomSides.west, 'south')}
              </div>
              <div className="col-start-2 row-start-3 flex gap-2.5">
                {renderRooms(bottomSides.east, 'south')}
              </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 h-24 overflow-hidden border-t border-[#c9b88f]/60 bg-[linear-gradient(180deg,#F6E9C8,#D9C79A)]">
              <div className="pointer-events-none absolute inset-x-6 top-1 flex h-7 justify-around overflow-hidden" aria-hidden="true">
                {Array.from({ length: 16 }).map((_, index) => (
                  <span key={index} className="flex h-7 flex-col items-center overflow-hidden">
                    <Trees className="h-4 w-4 text-emerald-800/75" />
                    <span className="h-2 w-1 bg-amber-900/40" />
                  </span>
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-1 flex items-center justify-between px-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#4b3a1f]">
                  Baku Boulevard &amp; Courtyard View
                </p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4b3a1f]/70">
                  Warm garden promenade Â· Floor {floor}
                </p>
              </div>
            </div>

            <span className="pointer-events-none absolute -right-2 top-40 select-none font-serif text-[170px] font-bold leading-none text-navy/[0.035]">
              {floor}
            </span>
          </div>
        </motion.div>

          <RichHoverPreview room={hoveredRoom} />
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-3 px-1 pb-2 pt-2 sm:hidden">
        {sortedRooms.map((room) => (
          <MobileSuiteCard
            key={room._id}
            room={room}
            dimmed={!matchesHighlight(room, highlight)}
            selected={selectedRoomId === room._id}
            onSelect={onRoomSelect}
          />
        ))}
      </div>
    </div>
  )
}









