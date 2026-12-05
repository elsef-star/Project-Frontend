import { useMemo, useState } from 'react'
import { Images, MapPin } from 'lucide-react'
import { ImageLightbox } from '@/components/common/ImageLightbox'
import { SmartImage } from '@/components/common/SmartImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useSeo } from '@/hooks/useSeo'
import { HOTEL_IMAGES } from '@/lib/images'
import { cn } from '@/lib/utils'

type Category = 'All' | 'Rooms & Suites' | 'Dining' | 'Pool & Spa' | 'Caspian Views'

const CATEGORIES: Category[] = [
  'All',
  'Rooms & Suites',
  'Dining',
  'Pool & Spa',
  'Caspian Views',
]

const PHOTOS: Array<{ src: string; title: string; category: Exclude<Category, 'All'> }> = [
  { src: HOTEL_IMAGES.suite, title: 'Signature suite', category: 'Rooms & Suites' },
  { src: HOTEL_IMAGES.terrace, title: 'Private terrace', category: 'Rooms & Suites' },
  { src: HOTEL_IMAGES.lobby, title: 'The arrival lobby', category: 'Rooms & Suites' },
  { src: HOTEL_IMAGES.concierge, title: 'Concierge reception', category: 'Rooms & Suites' },
  { src: HOTEL_IMAGES.dining, title: 'Caspian dining room', category: 'Dining' },
  { src: HOTEL_IMAGES.pool, title: 'Infinity pool', category: 'Pool & Spa' },
  { src: HOTEL_IMAGES.spa, title: 'Thermal spa', category: 'Pool & Spa' },
  { src: HOTEL_IMAGES.coastal, title: 'Seafront promenade', category: 'Caspian Views' },
  { src: HOTEL_IMAGES.hero, title: 'Caspian horizon', category: 'Caspian Views' },
  { src: HOTEL_IMAGES.chauffeur, title: 'Arrival in Baku', category: 'Caspian Views' },
]

export function GalleryPage() {
  useSeo({
    title: 'Photo Gallery',
    description:
      'Explore the suites, dining, spa, and Caspian seafront views of Caspian Horizon Hotel in Baku.',
    path: '/gallery',
  })

  const [category, setCategory] = useState<Category>('All')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [initialIndex, setInitialIndex] = useState(0)

  const photos = useMemo(
    () =>
      category === 'All'
        ? PHOTOS
        : PHOTOS.filter((photo) => photo.category === category),
    [category]
  )

  const openPhoto = (index: number) => {
    setInitialIndex(index)
    setLightboxOpen(true)
  }

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-navy py-16 text-ivory md:py-24">
        <SmartImage
          src={HOTEL_IMAGES.terrace}
          alt=""
          loading="eager"
          containerClassName="absolute inset-0 opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/30" />
        <div className="container relative z-10">
          <Badge
            variant="outline"
            className="mb-4 border-white/25 bg-white/10 text-[10px] uppercase tracking-[0.3em] text-ivory"
          >
            Visual journal
          </Badge>
          <h1 className="font-serif text-4xl font-medium md:text-6xl">Gallery</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ivory/70 md:text-base">
            A closer look at the light, texture, and seafront calm that define a
            Caspian Horizon stay.
          </p>
        </div>
      </section>

      <section className="container py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-navy">
            <Images className="h-4 w-4 text-accent" />
            {photos.length} photograph{photos.length === 1 ? '' : 's'}
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Gallery categories">
            {CATEGORIES.map((item) => (
              <Button
                key={item}
                type="button"
                size="sm"
                variant={category === item ? 'gold' : 'outline'}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => openPhoto(index)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-white text-left shadow-sm"
              aria-label={`Open ${photo.title} in gallery`}
            >
              <SmartImage
                src={photo.src}
                alt={photo.title}
                containerClassName="h-full w-full transition-transform duration-700 group-hover:scale-105"
                imageClassName="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/90 to-transparent p-4 pt-10">
                <p className="text-sm font-semibold text-ivory">{photo.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-ivory/70">
                  <MapPin className="h-3 w-3" />
                  {photo.category}
                </p>
              </div>
            </button>
          ))}
        </div>

        <p className={cn('mt-8 text-center text-xs text-muted-foreground')}>
          Select any photograph for a full-screen preview.
        </p>
      </section>

      <ImageLightbox
        images={photos.map((photo) => photo.src)}
        alt="Caspian Horizon gallery"
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        initialIndex={initialIndex}
      />
    </div>
  )
}
