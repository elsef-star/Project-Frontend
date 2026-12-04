import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageSquareQuote, Send, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatDate } from '@/lib/format'
import { EASE_LUXE } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useAppSelector } from '@/store/hooks'

interface GuestReview {
  id: string
  name: string
  rating: number
  text: string
  date: string
}

interface RoomReviewsProps {
  roomId: string
}

const seedReviews: GuestReview[] = [
  {
    id: 'seed-1',
    name: 'Amelia R.',
    rating: 5,
    text: 'The light in this suite is extraordinary. Turndown service remembered every small preference, and the Caspian view at sunrise alone was worth the stay.',
    date: '2026-02-18',
  },
  {
    id: 'seed-2',
    name: 'Daniel K.',
    rating: 5,
    text: 'Quiet, composed, and deeply comfortable. The concierge arranged a private yacht morning with almost no notice. We will return.',
    date: '2026-01-09',
  },
  {
    id: 'seed-3',
    name: 'Sofia M.',
    rating: 4,
    text: 'Beautifully finished and impeccably clean. Breakfast on the terrace was a highlight, though we wished we had booked an extra night.',
    date: '2025-12-21',
  },
]

function storageKey(roomId: string) {
  return `caspian-horizon-reviews-${roomId}`
}

function loadReviews(roomId: string): GuestReview[] {
  try {
    const stored = localStorage.getItem(storageKey(roomId))

    if (stored) {
      const parsed: unknown = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        return parsed as GuestReview[]
      }
    }
  } catch {
    return seedReviews
  }

  return seedReviews
}

export function RoomReviews({ roomId }: RoomReviewsProps) {
  const user = useAppSelector((state) => state.auth.user)
  const [reviews, setReviews] = useState<GuestReview[]>(() =>
    loadReviews(roomId)
  )
  const [name, setName] = useState(user?.name ?? '')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(roomId), JSON.stringify(reviews))
    } catch {
      return
    }
  }, [reviews, roomId])

  const average =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (text.trim().length < 10) {
      toast.error('Please share at least a sentence about your stay.')
      return
    }

    const review: GuestReview = {
      id: `review-${Date.now()}`,
      name: name.trim() || 'Verified guest',
      rating,
      text: text.trim(),
      date: new Date().toISOString(),
    }

    setReviews((current) => [review, ...current])
    setText('')
    setRating(5)
    toast.success('Thank you for sharing your stay.')
  }

  return (
    <div className="mt-10 rounded-2xl border border-border bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy">
            Guest impressions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {reviews.length} verified stay{reviews.length === 1 ? '' : 's'} for
            this suite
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
              Guest rating
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {reviews.map((review) => (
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
                    {review.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-navy">
                        {review.name}
                      </p>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {formatDate(review.date)}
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
                      {review.text}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-xl border border-border/70 bg-secondary/40 p-4"
        >
          <p className="flex items-center gap-2 font-serif text-xl font-semibold text-navy">
            <MessageSquareQuote className="h-4 w-4 text-accent" />
            Share your stay
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            A short note helps future guests choose their suite.
          </p>

          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor={`review-name-${roomId}`}>Your name</Label>
              <Input
                id={`review-name-${roomId}`}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Guest name"
                maxLength={80}
              />
            </div>

            <div>
              <Label>Rating</Label>
              <div className="mt-1.5 flex gap-1">
                {Array.from({ length: 5 }).map((_, index) => {
                  const value = index + 1

                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} star${value === 1 ? '' : 's'}`}
                      aria-pressed={rating === value}
                      className="rounded p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        className={cn(
                          'h-6 w-6',
                          value <= rating
                            ? 'fill-champagne text-champagne'
                            : 'text-muted-foreground/30'
                        )}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`review-text-${roomId}`}>Your impression</Label>
              <Textarea
                id={`review-text-${roomId}`}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="What made the stay memorable?"
                maxLength={800}
                rows={4}
              />
            </div>

            <Button type="submit" variant="gold" className="w-full">
              <Send className="mr-2 h-4 w-4" />
              Publish review
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
