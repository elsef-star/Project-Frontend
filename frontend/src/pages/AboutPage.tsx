import {
  Clock3,
  Compass,
  Landmark,
  MapPin,
  Plane,
  Waves,
} from 'lucide-react'
import { FaqAccordion } from '@/components/home/FaqAccordion'
import { SmartImage } from '@/components/common/SmartImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useSeo } from '@/hooks/useSeo'
import { HOTEL_IMAGES } from '@/lib/images'

const DISTANCES = [
  {
    icon: Plane,
    place: 'Heydar Aliyev International Airport',
    detail: 'Approximately 25 minutes by car',
    note: 'Private chauffeur available on request',
  },
  {
    icon: Waves,
    place: 'Baku Boulevard & Caspian seafront',
    detail: 'A five-minute walk from the lobby',
    note: 'Sunset promenade and marina access',
  },
  {
    icon: Landmark,
    place: 'Icherisheher (Old City)',
    detail: 'Approximately 10 minutes by car',
    note: 'UNESCO-listed walls and Maiden Tower',
  },
]

const MAP_SRC =
  'https://www.openstreetmap.org/export/embed.html?bbox=49.82%2C40.35%2C49.93%2C40.43&layer=mapnik&marker=40.4093%2C49.8671'

export function AboutPage() {
  useSeo({
    title: 'About & Location',
    description:
      'Discover Caspian Horizon Hotel on the Baku seafront, minutes from Baku Boulevard, Icherisheher, and Heydar Aliyev International Airport.',
    path: '/about',
  })

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-navy py-16 text-ivory md:py-24">
        <SmartImage
          src={HOTEL_IMAGES.coastal}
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
            Our story
          </Badge>
          <h1 className="font-serif text-4xl font-medium md:text-6xl">
            About &amp; Location
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ivory/70 md:text-base">
            A quiet address on the Caspian seafront, composed for travellers who
            want Baku at their doorstep without ever losing the calm of the water.
          </p>
        </div>
      </section>

      <section className="container py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">
              Caspian Horizon
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-navy md:text-4xl">
              Built around the light of the Caspian
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
              <p>
                Our hotel sits on Baku’s seafront boulevard, where the old city
                silhouette meets the open water. Every suite was designed to frame
                that horizon — with soft linens, considered materials, and the
                kind of service that anticipates rather than interrupts.
              </p>
              <p>
                From the morning promenade to an evening on the terrace, the city
                unfolds at an unhurried pace. We are a short drive from the
                airport and an even shorter walk from the boulevard, making both
                arrival and exploration effortless.
              </p>
            </div>
            <Button asChild variant="gold" className="mt-7">
              <a href="https://www.openstreetmap.org/?mlat=40.4093&mlon=49.8671#map=15/40.4093/49.8671">
                Open full map
                <Compass className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
          <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
            <iframe
              title="Map showing Caspian Horizon Hotel on the Baku seafront"
              src={MAP_SRC}
              className="h-[320px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-ivory py-14 md:py-20">
        <div className="container">
          <h2 className="font-serif text-3xl font-semibold text-navy">
            Everything is close
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Distances from our seafront address.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {DISTANCES.map((item) => {
              const Icon = item.icon

              return (
                <Card key={item.place} className="border-border/70">
                  <CardContent className="p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-champagne">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-serif text-xl font-semibold text-navy">
                      {item.place}
                    </h3>
                    <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-accent">
                      <Clock3 className="h-4 w-4" />
                      {item.detail}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-accent" />
            Caspian Boulevard, Baku, Azerbaijan
          </p>
        </div>
      </section>

      <section className="container py-14 md:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">
              Good to know
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-navy md:text-4xl">
              Frequently asked questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>
    </div>
  )
}
