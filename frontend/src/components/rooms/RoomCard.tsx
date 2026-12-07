import {
  ArrowLeftRight,
  ArrowUpRight,
  BadgeCheck,
  BedDouble,
  Eye,
  Maximize,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { SmartImage } from '@/components/common/SmartImage'
import { WishlistButton } from '@/components/rooms/WishlistButton'
import { useCurrency } from '@/hooks/useCurrency'
import { getRoomFacts, ROOM_PERKS } from '@/lib/roomFacts'
import { cn } from '@/lib/utils'
import type { Room } from '@/types'

interface RoomCardProps {
  room: Room
  onQuickView?: (room: Room) => void
  onToggleCompare?: (room: Room) => void
  isComparing?: boolean
  compareDisabled?: boolean
}

export function RoomCard({
  room,
  onQuickView,
  onToggleCompare,
  isComparing = false,
  compareDisabled = false,
}: RoomCardProps) {
  const { formatCurrency } = useCurrency()
  const facts = getRoomFacts(room)

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="h-full"
    >
      <Card className="group flex h-full flex-col overflow-hidden border-border/60 bg-white transition-shadow duration-500 hover:shadow-luxury">
        <div className="relative aspect-[4/3] overflow-hidden">
          <SmartImage
            src={room.images[0]}
            alt={room.title}
            containerClassName="h-full w-full"
            imageClassName="transition-[transform,opacity] duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />
          <div className="absolute left-4 top-4 flex gap-2">
            <Badge className="border-white/30 bg-white/90 text-navy backdrop-blur">
              Floor {room.floor}
            </Badge>
            <Badge variant="gold" className="backdrop-blur">
              {room.type}
            </Badge>
          </div>

          <WishlistButton
            roomId={room._id}
            roomTitle={room.title}
            floating
            className={cn(
              'absolute right-3',
              onToggleCompare ? 'top-[58px]' : 'top-3'
            )}
          />

          {onToggleCompare ? (
            <button
              type="button"
              onClick={() => onToggleCompare(room)}
              disabled={compareDisabled && !isComparing}
              aria-pressed={isComparing}
              className={cn(
                'absolute right-3 top-3 flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur transition',
                isComparing
                  ? 'border-champagne bg-champagne text-navy'
                  : 'border-white/30 bg-navy/50 text-ivory hover:border-champagne hover:text-champagne',
                compareDisabled && !isComparing && 'cursor-not-allowed opacity-40'
              )}
            >
              <ArrowLeftRight className="h-3 w-3" />
              {isComparing ? 'Selected' : 'Compare'}
            </button>
          ) : null}

          <div className="absolute bottom-4 left-4 flex items-center gap-3 text-xs font-semibold text-white">
            <span className="flex items-center gap-1.5">
              <Maximize className="h-3.5 w-3.5" />
              {room.sizeSqm} mÂ²
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {room.capacity} guests
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <BedDouble className="h-3.5 w-3.5" />
              {room.type}
            </span>
          </div>

          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(room)}
              className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-navy opacity-100 backdrop-blur transition hover:border-champagne hover:bg-champagne sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
            >
              <Eye className="h-3.5 w-3.5" />
              Quick preview
            </button>
          ) : null}
        </div>

        <CardContent className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
                Room {room.roomNumber}
                {room.isFeatured ? (
                  <span className="inline-flex items-center gap-1 text-[#8a6a2f]">
                    <Star className="h-3 w-3 fill-current" />
                    Featured
                  </span>
                ) : null}
              </p>
              <h3 className="font-serif text-xl font-semibold leading-tight text-navy">
                {room.title}
              </h3>
            </div>
            <div className="text-right">
              <p className="font-serif text-2xl font-semibold text-navy">
                {formatCurrency(room.pricePerNight)}
              </p>
              <p className="text-[11px] text-muted-foreground">per night</p>
            </div>
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {room.description}
          </p>

          {room.offerTitle ? (
            <div className="mt-4 rounded-xl border border-champagne/30 bg-champagne/10 p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a2f]">
                <Sparkles className="h-3.5 w-3.5" />
                Direct-booking offer
              </p>
              <p className="mt-1 text-sm font-semibold text-navy">
                {room.offerTitle}
              </p>
              {room.offerDescription ? (
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {room.offerDescription}
                </p>
              ) : null}
              {room.offerPrice !== undefined && room.offerPrice !== null ? (
                <p className="mt-1 text-xs font-semibold text-[#8a6a2f]">
                  {formatCurrency(room.offerPrice)} per night
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] font-medium text-navy/75">
            <span className="flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5 shrink-0 text-accent" />
              {facts.bedConfiguration}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-accent" />
              {facts.occupancy}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 shrink-0 text-accent" />
              {facts.viewType}
            </span>
            <span className="flex items-center gap-1.5">
              <Maximize className="h-3.5 w-3.5 shrink-0 text-accent" />
              {facts.size}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {ROOM_PERKS.map((perk) => (
              <span
                key={perk}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700"
              >
                <BadgeCheck className="h-3 w-3" />
                {perk}
              </span>
            ))}
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-[1fr_auto]">
            <Button
              asChild
              variant="outline"
              className="w-full justify-between group-hover:border-accent/60"
            >
              <Link to={`/rooms/${room._id}`}>
                View &amp; book
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            {onQuickView ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="hidden border border-border sm:inline-flex"
                onClick={() => onQuickView(room)}
                aria-label={`Quick preview ${room.title}`}
              >
                <Eye className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

