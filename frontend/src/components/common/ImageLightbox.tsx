import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react'
import { SmartImage } from '@/components/common/SmartImage'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { EASE_LUXE } from '@/lib/motion'
import { ROOM_FALLBACK_IMAGE } from '@/lib/images'
import { cn } from '@/lib/utils'

interface ImageLightboxProps {
  images: string[]
  alt: string
  open: boolean
  onOpenChange: (open: boolean) => void
  initialIndex?: number
}

export function ImageLightbox({
  images,
  alt,
  open,
  onOpenChange,
  initialIndex = 0,
}: ImageLightboxProps) {
  const [index, setIndex] = useState(initialIndex)
  const [direction, setDirection] = useState(1)

  useEffect(() => {
    if (open) {
      setIndex(initialIndex)
    }
  }, [open, initialIndex])

  const gallery = images.length > 0 ? images : [ROOM_FALLBACK_IMAGE]
  const total = gallery.length

  const goTo = (nextIndex: number, nextDirection: number) => {
    setDirection(nextDirection)
    setIndex((nextIndex + total) % total)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[92vh] max-w-[96vw] gap-0 overflow-hidden border-white/10 bg-navy/95 p-0 text-ivory backdrop-blur-2xl sm:max-w-[96vw]">
        <DialogTitle className="sr-only">{alt} photo gallery</DialogTitle>

        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-ivory/70">
            <span className="flex items-center gap-2 uppercase tracking-[0.2em]">
              <ImageIcon className="h-3.5 w-3.5 text-champagne" />
              {alt}
            </span>
            <span className="tabular-nums">
              {index + 1} / {total}
            </span>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-8">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={`${gallery[index]}-${index}`}
                custom={direction}
                initial={{ opacity: 0, x: direction * 60, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -60, scale: 0.97 }}
                transition={{ duration: 0.42, ease: EASE_LUXE }}
                className="flex max-h-full max-w-full items-center justify-center rounded-xl shadow-luxury-lg"
              >
                <SmartImage
                  src={gallery[index]}
                  alt={`${alt} view ${index + 1}`}
                  loading="eager"
                  containerClassName="max-h-full max-w-full rounded-xl"
                  imageClassName="h-auto w-auto max-h-[70vh] max-w-full object-contain"
                />
              </motion.div>
            </AnimatePresence>

            {total > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => goTo(index - 1, -1)}
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-navy/60 text-ivory backdrop-blur transition hover:border-champagne hover:text-champagne sm:left-6"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(index + 1, 1)}
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-navy/60 text-ivory backdrop-blur transition hover:border-champagne hover:text-champagne sm:right-6"
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </div>

          {total > 1 ? (
            <div className="hide-scrollbar flex gap-2 overflow-x-auto border-t border-white/10 px-4 py-4">
              {gallery.map((image, thumbIndex) => (
                <button
                  key={`${image}-${thumbIndex}`}
                  type="button"
                  onClick={() => goTo(thumbIndex, thumbIndex > index ? 1 : -1)}
                  className={cn(
                    'h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition',
                    index === thumbIndex
                      ? 'border-champagne opacity-100'
                      : 'border-transparent opacity-50 hover:opacity-90'
                  )}
                  aria-label={`View photo ${thumbIndex + 1}`}
                >
                  <SmartImage
                    src={image}
                    alt=""
                    containerClassName="h-full w-full"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
