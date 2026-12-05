import { AnimatePresence, motion } from 'framer-motion'
import { MessageSquareQuote, Star } from 'lucide-react'
import { formatDate } from '@/lib/format'
import { EASE_LUXE } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useGetRoomReviewsQuery } from '@/store/api/reviewsApi'

interface RoomReviewsProps {
  roomId: string
}

function reviewerName(review: { user: unknown }): string {
  if (review.user && typeof review.user === 'object' && 'name' in review.user) {
    return String(review.user.name)
  }

  return 'Verified guest'
}

export function RoomReviews({ roomId }: RoomReviewsProps) {
  const { data: reviews, isLoading, isError, refetch } =
    useGetRoomReviewsQuery(roomId)
  const list = reviews ?? []
  const average =
    list.length > 0
      ? list.reduce((sum, review) => sum + review.rating, 0) / list.length
      : 0

  return (
    <div className="mt-10 rounded-2xl border border-border bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy">
            Verified guest reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Only guests with a confirmed stay can share an impression.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-ivory px-4 py-2.5">
          <p className="font-serif text-3xl font-semibold text-navy">
            {average.toFixed(1)}
          </p>
          <div>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={cn(
                    'h-3.5 w-3.5',
                    index < Math.round(average)
                      ? 'fill-champagne text-champagne'
                      : 'text-muted-foreground/30'
                  )}
                />
              ))}
            </div>
            <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
              {list.length} review{list.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : null}

      {isError ? (
        <div className="mt-6 rounded-xl border border-border bg-ivory/50 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Reviews are temporarily unavailable.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 text-xs font-semibold text-accent hover:underline"
          >
            Try again
          </button>
        </div>
      ) : null}

      {!isLoading && !isError && list.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-border bg-ivory/50 p-8 text-center">
          <MessageSquareQuote className="h-8 w-8 text-accent" />
          <p className="text-sm font-semibold text-navy">
            No verified reviews yet
          </p>
          <p className="max-w-sm text-xs leading-5 text-muted-foreground">
            Reviews appear once guests with a confirmed stay share their
            experience.
          </p>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        <AnimatePresence initial={false}>
          {list.map((review) => (
            <motion.article
              key={review.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE_LUXE }}
              className="rounded-xl border border-border/70 bg-ivory/50 p-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-champagne">
                  {reviewerName(review).charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-navy">
                      {reviewerName(review)}
                    </p>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <div className="mt-1 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={cn(
                          'h-3 w-3',
                          index < review.rating
                            ? 'fill-champagne text-champagne'
                            : 'text-muted-foreground/30'
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {review.comment}
                  </p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                    Verified stay
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
