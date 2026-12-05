import { useState, type FormEvent } from 'react'
import { Loader2, MessageSquareQuote, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getApiErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'
import { useCreateReviewMutation } from '@/store/api/reviewsApi'
import type { Booking } from '@/types'

interface ReviewDialogProps {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ReviewDialog({ booking, open, onOpenChange }: ReviewDialogProps) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [createReview, { isLoading }] = useCreateReviewMutation()

  const roomTitle =
    booking && typeof booking.room === 'object'
      ? `${booking.room.title} · Room ${booking.room.roomNumber}`
      : 'your suite'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!booking) {
      return
    }

    if (comment.trim().length < 10) {
      toast.error('Please share at least a sentence about your stay.')
      return
    }

    try {
      await createReview({
        booking: booking._id,
        rating,
        comment: comment.trim(),
      }).unwrap()

      toast.success('Thank you — your verified review is now live.')
      setComment('')
      setRating(5)
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to publish your review.'))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isLoading) {
          onOpenChange(nextOpen)
        }
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquareQuote className="h-5 w-5 text-accent" />
            Share your stay
          </DialogTitle>
          <DialogDescription>
            Reviewing {roomTitle}. Your rating is tied to this confirmed
            reservation and can only be submitted once.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Your rating</Label>
            <div className="flex gap-1">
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
                        'h-7 w-7',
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

          <div className="space-y-2">
            <Label htmlFor="review-comment">Your impression</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="What made this stay memorable?"
              minLength={10}
              maxLength={1000}
              rows={5}
            />
            <p className="text-[11px] text-muted-foreground">
              {comment.trim().length} / 1000 characters · minimum 10
            </p>
          </div>

          <Button type="submit" variant="gold" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Publishing…
              </>
            ) : (
              'Publish verified review'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
