import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SmartImage } from '@/components/common/SmartImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { useCurrency } from '@/hooks/useCurrency'
import { EASE_LUXE } from '@/lib/motion'
import type { Room } from '@/types'

interface RoomCompareDialogProps {
  rooms: Room[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onRemove?: (roomId: string) => void
}


export function RoomCompareDialog({
  rooms,
  open,
  onOpenChange,
  onRemove,
}: RoomCompareDialogProps) {
  const { formatCurrency } = useCurrency()
  const rows = [
    { label: 'Rate per night', render: (room: Room) => formatCurrency(room.pricePerNight) },
    { label: 'Size', render: (room: Room) => `${room.sizeSqm} m²` },
    { label: 'Floor', render: (room: Room) => `Floor ${room.floor}` },
    { label: 'Capacity', render: (room: Room) => `Up to ${room.capacity} guests` },
    { label: 'Room type', render: (room: Room) => room.type },
    { label: 'Room number', render: (room: Room) => `#${room.roomNumber}` },
  ]
  if (rooms.length === 0) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto p-0">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-white/95 px-6 py-5 backdrop-blur">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-accent">
              Side by side
            </p>
            <DialogTitle className="mt-1 text-3xl">Compare suites</DialogTitle>
            <DialogDescription>
              Weigh the details that matter before choosing your residence.
            </DialogDescription>
          </div>
          <Badge variant="secondary">{rooms.length} selected</Badge>
        </div>

        <div className="overflow-x-auto p-5 sm:p-6">
          <div
            className="grid min-w-[640px] gap-4"
            style={{
              gridTemplateColumns: `180px repeat(${rooms.length}, minmax(200px, 1fr))`,
            }}
          >
            <div />
            <AnimatePresence initial={false}>
              {rooms.map((room) => (
                <motion.div
                  key={room._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: EASE_LUXE }}
                  className="relative rounded-2xl border border-border bg-white p-3"
                >
                  <div className="relative overflow-hidden rounded-xl">
                    <SmartImage
                      src={room.images[0]}
                      alt={room.title}
                      containerClassName="aspect-[4/3] w-full"
                    />
                    {onRemove ? (
                      <button
                        type="button"
                        onClick={() => onRemove(room._id)}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-navy backdrop-blur transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${room.title} from comparison`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-semibold leading-tight text-navy">
                    {room.title}
                  </h3>
                  <Badge variant="gold" className="mt-2 text-[9px]">
                    {room.type}
                  </Badge>
                  <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                    <Link to={`/rooms/${room._id}`} onClick={() => onOpenChange(false)}>
                      View suite
                      <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>

            {rows.map((row) => (
              <div key={row.label} className="contents">
                <div className="flex items-center border-t border-border py-3 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {row.label}
                </div>
                {rooms.map((room) => (
                  <div
                    key={`${row.label}-${room._id}`}
                    className="flex items-center border-t border-border py-3 text-sm font-medium text-navy"
                  >
                    {row.render(room)}
                  </div>
                ))}
              </div>
            ))}

            <div className="flex items-center border-t border-border py-4 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Amenities
            </div>
            {rooms.map((room) => (
              <div
                key={`amenities-${room._id}`}
                className="border-t border-border py-4"
              >
                <div className="flex flex-wrap gap-1.5">
                  {room.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-[10px] font-semibold text-navy/75"
                    >
                      <Check className="h-2.5 w-2.5 text-emerald-600" />
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-border bg-ivory px-6 py-4 text-xs text-muted-foreground">
          <Sparkles className="h-4 w-4 text-accent" />
          Rates include breakfast for two when reserved direct.
        </div>
      </DialogContent>
    </Dialog>
  )
}


