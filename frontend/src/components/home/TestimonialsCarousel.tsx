import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EASE_LUXE } from '@/lib/motion'

const TESTIMONIALS = [
  {
    name: 'Amelia Hart',
    location: 'London, United Kingdom',
    stay: 'Caspian Signature Suite',
    quote:
      'From the private arrival transfer to the candlelit dinner on the terrace, every detail felt anticipated rather than arranged. The quietest luxury I have experienced in years.',
    rating: 5,
  },
  {
    name: 'Rashid Aliyev',
    location: 'Dubai, UAE',
    stay: 'Presidential Penthouse',
    quote:
      'The penthouse view is extraordinary, but it is the team that makes Caspian Horizon unforgettable. They remembered our daughter’s birthday and turned the evening into something magical.',
    rating: 5,
  },
  {
    name: 'Sofia Laurent',
    location: 'Paris, France',
    stay: 'Sea View Deluxe',
    quote:
      'A rare balance of architectural beauty and genuine warmth. Breakfast arrived exactly as requested, the spa ritual was sublime, and the sea was visible from the bathtub.',
    rating: 5,
  },
  {
    name: 'James Whitmore',
    location: 'New York, United States',
    stay: 'Royal Caspian Suite',
    quote:
      'I came for a board retreat and stayed an extra three nights. The floor map made choosing our suite effortless, and the concierge handled every change without a trace of friction.',
    rating: 5,
  },
]

export function TestimonialsCarousel() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  const goTo = (nextIndex: number, nextDirection: number) => {
    setDirection(nextDirection)
    setIndex((nextIndex + TESTIMONIALS.length) % TESTIMONIALS.length)
  }

  const testimonial = TESTIMONIALS[index]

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
            Verified reflections from guests who have experienced the quiet
            choreography of a Caspian Horizon stay.
          </p>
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
              {String(TESTIMONIALS.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="relative min-h-[330px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.blockquote
              key={testimonial.name}
              custom={direction}
              initial={{ opacity: 0, x: direction * 55, filter: 'blur(4px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: direction * -55, filter: 'blur(4px)' }}
              transition={{ duration: 0.55, ease: EASE_LUXE }}
              className="relative rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-xl sm:p-10"
            >
              <Quote className="h-10 w-10 text-champagne/60" />
              <div className="mt-4 flex gap-1">
                {Array.from({ length: testimonial.rating }).map((_, starIndex) => (
                  <Star
                    key={starIndex}
                    className="h-4 w-4 fill-champagne text-champagne"
                  />
                ))}
              </div>
              <p className="mt-5 font-serif text-xl font-medium leading-relaxed text-ivory sm:text-2xl">
                “{testimonial.quote}”
              </p>
              <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-champagne text-sm font-bold text-navy">
                    {testimonial.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{testimonial.name}</p>
                    <p className="text-xs text-ivory/50">{testimonial.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge
                    variant="outline"
                    className="border-champagne/30 bg-champagne/10 text-[9px] uppercase tracking-[0.18em] text-champagne"
                  >
                    Verified stay
                  </Badge>
                  <p className="mt-1.5 text-[11px] text-ivory/45">{testimonial.stay}</p>
                </div>
              </div>
            </motion.blockquote>
          </AnimatePresence>

          <div className="mt-5 flex justify-center gap-2 lg:justify-start">
            {TESTIMONIALS.map((item, dotIndex) => (
              <button
                key={item.name}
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
        </div>
      </div>
    </section>
  )
}
