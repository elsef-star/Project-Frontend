import { useEffect, useState } from 'react'
import { Heart, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SmartImage } from '@/components/common/SmartImage'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useCurrency } from '@/hooks/useCurrency'
import { OPEN_WISHLIST_EVENT } from '@/lib/wishlist'
import { useGetRoomsQuery } from '@/store/api/roomsApi'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  clearWishlist,
  removeRoom,
  selectWishlistIds,
} from '@/store/slices/wishlistSlice'

interface WishlistDrawerProps {
  variant?: 'icon' | 'menu'
}

export function WishlistDrawer({ variant = 'icon' }: WishlistDrawerProps) {
  const { formatCurrency } = useCurrency()
  const dispatch = useAppDispatch()
  const ids = useAppSelector(selectWishlistIds)
  const [open, setOpen] = useState(false)
  const { data: rooms = [] } = useGetRoomsQuery(undefined, { skip: !open })

  useEffect(() => {
    const handleOpen = () => setOpen(true)
    window.addEventListener(OPEN_WISHLIST_EVENT, handleOpen)

    return () => {
      window.removeEventListener(OPEN_WISHLIST_EVENT, handleOpen)
    }
  }, [])

  const savedRooms = ids
    .map((id) => rooms.find((room) => room._id === id))
    .filter((room): room is (typeof rooms)[number] => Boolean(room))

  const countBadge =
    ids.length > 0 ? (
      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-champagne px-1 text-[10px] font-bold text-navy">
        {ids.length}
      </span>
    ) : null

  const trigger =
    variant === 'menu' ? (
      <Button variant="outline" className="relative w-full justify-start">
        <Heart className="mr-2 h-4 w-4" />
        Saved suites
        {countBadge}
      </Button>
    ) : (
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        aria-label={`Open saved suites (${ids.length})`}
      >
        <Heart className="h-5 w-5" />
        {countBadge}
      </Button>
    )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="right" className="flex flex-col bg-ivory">
        <SheetHeader>
          <SheetTitle>Your saved suites</SheetTitle>
          <SheetDescription>
            Keep your favourites together, then compare them on the rooms page.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 flex-1 space-y-3 overflow-y-auto">
          {savedRooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-white px-5 py-12 text-center">
              <Heart className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-serif text-xl font-semibold text-navy">
                No saved suites yet
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Tap the heart on any room to keep it here for later.
              </p>
              <Button asChild variant="outline" className="mt-5" onClick={() => setOpen(false)}>
                <Link to="/rooms">Explore rooms</Link>
              </Button>
            </div>
          ) : (
            savedRooms.map((room) => (
              <div
                key={room._id}
                className="flex gap-3 rounded-2xl border border-border bg-white p-3"
              >
                <SmartImage
                  src={room.images[0]}
                  alt={room.title}
                  containerClassName="h-20 w-24 shrink-0 overflow-hidden rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                    Room {room.roomNumber}
                  </p>
                  <Link
                    to={`/rooms/${room._id}`}
                    onClick={() => setOpen(false)}
                    className="mt-0.5 block truncate font-serif text-lg font-semibold text-navy hover:text-accent"
                  >
                    {room.title}
                  </Link>
                  <p className="mt-0.5 text-xs font-semibold text-navy/70">
                    {formatCurrency(room.pricePerNight)} / night
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${room.title} from saved suites`}
                  onClick={() => dispatch(removeRoom(room._id))}
                  className="text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>

        {savedRooms.length > 0 ? (
          <SheetFooter className="mt-6 border-t border-border pt-5">
            <Button
              variant="ghost"
              onClick={() => dispatch(clearWishlist())}
              className="text-rose-600 hover:bg-rose-50"
            >
              Clear all
            </Button>
            <Button asChild variant="gold" onClick={() => setOpen(false)}>
              <Link to="/rooms">Compare saved suites</Link>
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}



