import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EASE_LUXE } from '@/lib/motion'
import { useGetFeaturedReviewsQuery } from '@/store/api/reviewsApi'
import type { Review } from '@/types'

function reviewAuthor(review: Review): string {
  if (review.user && typeof review.user === 'object' && 'name' in review.user) {
    return review.user.name
  }

  return 'Verified guest'
}

function reviewRoom(review: Review): string {
  if (review.room && typeof review.room === 'object' && 'title' in review.room) {
    return `${review.room.title} · Room ${review.room.roomNumber}`
  }

  return 'Caspian Horizon suite'
}

export function TestimonialsCarousel() {
  const { data: reviews, isLoading } = useGetFeaturedReviewsQuery()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const list = reviews ?? []
  const total = list.length
  const testimonial = list[index % Math.max(total, 1)]

  const goTo = (nextIndex: number, nextDirection: number) => {
    if (total === 0) {
      return
    }

    setDirection(nextDirection)
    setIndex((nextIndex + total) % total)
  }

  return (
    <section className="relative isolate overflow-hidden bg-navy py-24 text-ivory">
      <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-champagne/10 blur-3xl" />
      <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="container relative z-10 grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-champagne">
            Guest journal
          </p>
          <h2 className="mt-3 text-balance font-serif text-4xl font-medium md:text-5xl">
            Stories from the shore
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-ivory/60 md:text-base">
            Verified reflections from guests who have completed a Caspian
            Horizon stay — every story tied to a real reservation.
          </p>
          {total > 1 ? (
            <div className="mt-7 flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => goTo(index - 1, -1)}
                className="border-white/20 bg-white/5 text-ivory hover:bg-white/10 hover:text-champagne"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => goTo(index + 1, 1)}
                className="border-white/20 bg-white/5 text-ivory hover:bg-white/10 hover:text-champagne"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <span className="ml-2 text-xs tabular-nums text-ivory/45">
                {String(index + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
            </div>
          ) : null}
        </div>

        <div className="relative min-h-[280px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.blockquote
              key={testimonial?.id ?? 'empty'}
              custom={direction}
              initial={{ opacity: 0, x: direction * 55, filter: 'blur(4px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: direction * -55, filter: 'blur(4px)' }}
              transition={{ duration: 0.55, ease: EASE_LUXE }}
              className="relative rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-xl sm:p-10"
            >
              <Quote className="h-10 w-10 text-champagne/60" />

              {testimonial ? (
                <>
                  <div className="mt-4 flex gap-1">
                    {Array.from({ length: testimonial.rating }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className="h-4 w-4 fill-champagne text-champagne"
                      />
                    ))}
                  </div>
                  <p className="mt-5 font-serif text-xl font-medium leading-relaxed text-ivory sm:text-2xl">
                    “{testimonial.comment}”
                  </p>
                  <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-champagne text-sm font-bold text-navy">
                        {reviewAuthor(testimonial).charAt(0)}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">
                          {reviewAuthor(testimonial)}
                        </p>
                        <p className="text-xs text-ivory/50">
                          {isLoading ? 'Loading stories…' : 'Caspian Horizon guest'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="outline"
                        className="border-champagne/30 bg-champagne/10 text-[9px] uppercase tracking-[0.18em] text-champagne"
                      >
                        Verified stay
                      </Badge>
                      <p className="mt-1.5 text-[11px] text-ivory/45">
                        {reviewRoom(testimonial)}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                  <p className="font-serif text-xl text-ivory">
                    The first verified guest story is still on its way.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-ivory/60">
                    Reviews appear here once guests complete and share their
                    stay with us.
                  </p>
                </div>
              )}
            </motion.blockquote>
          </AnimatePresence>

          {total > 1 ? (
            <div className="mt-5 flex justify-center gap-2 lg:justify-start">
              {list.map((item, dotIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(dotIndex, dotIndex > index ? 1 : -1)}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    dotIndex === index
                      ? 'w-8 bg-champagne'
                      : 'w-3 bg-white/20 hover:bg-white/40'
                  }`}
                  aria-label={`Show testimonial ${dotIndex + 1}`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
