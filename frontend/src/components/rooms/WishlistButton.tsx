import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { selectWishlistIds, toggleRoom } from '@/store/slices/wishlistSlice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

interface WishlistButtonProps {
  roomId: string
  roomTitle: string
  className?: string
  floating?: boolean
}

export function WishlistButton({
  roomId,
  roomTitle,
  className,
  floating = false,
}: WishlistButtonProps) {
  const dispatch = useAppDispatch()
  const ids = useAppSelector(selectWishlistIds)
  const saved = ids.includes(roomId)

  return (
    <Button
      type="button"
      variant={floating ? 'ghost' : 'outline'}
      size="icon"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${roomTitle} from saved suites` : `Save ${roomTitle} to your wishlist`}
      onClick={() => dispatch(toggleRoom(roomId))}
      className={cn(
        'shrink-0 rounded-full',
        floating &&
          'border border-white/30 bg-navy/50 text-ivory backdrop-blur hover:bg-navy/70',
        saved && !floating && 'border-rose-200 bg-rose-50 text-rose-600',
        saved && floating && 'text-rose-300',
        className
      )}
    >
      <Heart className={cn('h-4 w-4', saved && 'fill-current')} />
    </Button>
  )
}
