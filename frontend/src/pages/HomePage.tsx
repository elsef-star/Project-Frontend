import { useRef, useState } from 'react'
import {
  Accessibility,
  ArrowRight,
  ArrowUpCircle,
  BadgeCheck,
  CalendarX2,
  CarFront,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Footprints,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Sparkles,
  Star,
  UtensilsCrossed,
  Waves,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { AnimatedNumber } from '@/components/common/AnimatedNumber'
import { BookingConfirmationDialog } from '@/components/common/BookingConfirmationDialog'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'
import { SmartImage } from '@/components/common/SmartImage'
import { FaqAccordion } from '@/components/home/FaqAccordion'
import { SearchBar } from '@/components/home/SearchBar'
import { TestimonialsCarousel } from '@/components/home/TestimonialsCarousel'
import { QuickViewDialog } from '@/components/rooms/QuickViewDialog'
import { RoomCard } from '@/components/rooms/RoomCard'
import { useSeo } from '@/hooks/useSeo'
import { useSlowRequest } from '@/hooks/useSlowRequest'
import { LuxuryLoadingState } from '@/components/common/LuxuryLoadingState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { openGroupEnquiry } from '@/lib/enquiry'
import { HOTEL_IMAGES } from '@/lib/images'
import { EASE_LUXE, fadeUp, staggerContainer, viewportOnce } from '@/lib/motion'
import { useGetRoomsQuery } from '@/store/api/roomsApi'
import type { Booking, Room } from '@/types'

interface Experience {
  icon: LucideIcon
  title: string
  short: string
  description: string
  hours: string
  image: string
  highlights: string[]
}

const EXPERIENCES: Experience[] = [
  {
    icon: Waves,
    title: 'Caspian Infinity Pool',
    short:
      'A heated rooftop infinity pool suspended above the Caspian shoreline, open from sunrise to midnight.',
    description:
      'Our rooftop infinity pool appears to spill directly into the Caspian Sea. Cabanas are dressed in linen and cooled by sea breeze, while attendants circulate with chilled towels, citrus water, and a concise menu of coastal plates. At dusk, the water is lit from within and the horizon becomes part of the architecture.',
    hours: 'Daily, 6:00 AM — 12:00 AM',
    image: HOTEL_IMAGES.pool,
    highlights: ['Heated infinity edge', 'Private cabanas', 'Sunset swim service'],
  },
  {
    icon: Sparkles,
    title: 'Royal Hammam & Spa',
    short:
      'Private hammams, thermal suites, and bespoke rituals using mineral-rich coastal botanicals.',
    description:
      'A candlelit sequence of marble hammams, thermal suites, and treatment rooms designed for deep restoration. Our therapists blend Caspian mineral salts, coastal botanicals, and warm oil rituals. The Royal Hammam is reserved privately for couples or solo guests seeking complete stillness.',
    hours: 'Daily, 7:00 AM — 10:00 PM',
    image: HOTEL_IMAGES.spa,
    highlights: ['Private hammam', 'Thermal suite', 'Bespoke couples ritual'],
  },
  {
    icon: UtensilsCrossed,
    title: 'Skyline Rooftop Dining',
    short:
      'Seasonal tasting menus, rare Caspian caviar, and a candlelit terrace curated by our executive chef.',
    description:
      'Dinner unfolds on the rooftop terrace in a sequence of small, precise plates shaped by the Caspian coast. Our chef works with day-boat fishermen, market gardeners, and a dedicated caviar house. The tasting menu changes with the tide and the season, accompanied by a cellar of rare vintages.',
    hours: 'Daily, 12:00 PM — 11:30 PM',
    image: HOTEL_IMAGES.dining,
    highlights: ['Chef’s tasting menu', 'Caspian caviar cellar', 'Sunset terrace'],
  },
  {
    icon: CarFront,
    title: 'Private Chauffeur & Yacht',
    short:
      'A discreet door-to-door transfer in a chauffeured executive sedan, arranged around your schedule.',
    description:
      'From the airport to the promenade, our private chauffeur service moves at your pace. For a different view of the city, step aboard a private yacht for a golden-hour cruise along Baku Boulevard. Every journey is prepared with chilled water, a curated playlist, and a discreet driver who knows when to disappear.',
    hours: 'Available 24 hours by arrangement',
    image: HOTEL_IMAGES.chauffeur,
    highlights: ['Airport meet & greet', 'Private yacht charter', 'Hourly city driver'],
  },
]

const STATS: Array<{
  value: number
  suffix: string
  label: string
  decimals?: number
}> = [
  { value: 12, suffix: '', label: 'Signature suites' },
  { value: 3, suffix: '', label: 'Intimate floors' },
  { value: 4.9, suffix: '/5', label: 'Guest rating', decimals: 1 },
  { value: 24, suffix: '/7', label: 'Private concierge' },
]

const HOTEL_ADDRESS = 'Caspian Horizon Promenade, Baku 1000, Azerbaijan'
const HOTEL_PHONE = '+994 12 555 01 20'
const HOTEL_PHONE_HREF = 'tel:+994125550120'
const WHATSAPP_CONCIERGE =
  'https://wa.me/994125550120?text=Hello%20Caspian%20Horizon%2C%20I%27d%20like%20help%20planning%20a%20stay.'

const DIRECT_BENEFITS: Array<{
  icon: LucideIcon
  title: string
  detail: string
}> = [
  {
    icon: BadgeCheck,
    title: 'Best Rate Guaranteed',
    detail: 'Book direct for our lowest rate',
  },
  {
    icon: CalendarX2,
    title: 'Free Cancellation',
    detail: 'Up to 48 hours before arrival',
  },
  {
    icon: Wifi,
    title: 'Free Wi-Fi & Valet Parking',
    detail: 'Complimentary for every guest',
  },
  {
    icon: ArrowUpCircle,
    title: 'Priority Room Upgrade',
    detail: 'Subject to availability at check-in',
  },
]

const ARRIVAL_DISTANCES: Array<{
  icon: LucideIcon
  title: string
  detail: string
}> = [
  {
    icon: Plane,
    title: '25 minutes',
    detail: 'From Heydar Aliyev International Airport',
  },
  {
    icon: Footprints,
    title: '5-minute walk',
    detail: 'To Baku Boulevard and the Caspian seafront',
  },
  {
    icon: CarFront,
    title: 'On-site parking',
    detail: 'EV charging and valet service available',
  },
]

const ACCESSIBILITY_HIGHLIGHTS = [
  'Step-free lobby and restaurant access',
  'High-speed elevators serving all 3 floors',
  'Accessible suites with roll-in showers',
]

const STAY_OFFERS: Array<{
  icon: LucideIcon
  eyebrow: string
  title: string
  description: string
  perk: string
  cta: string
  to: string
}> = [
  {
    icon: Sparkles,
    eyebrow: 'Weekend Escape',
    title: 'Two nights on the boulevard',
    description:
      'Arrive Friday, exhale by sunset. A curated weekend with breakfast for two, a Caspian-facing suite, and a late checkout on Sunday.',
    perk: 'Complimentary breakfast · 2 PM late checkout',
    cta: 'Reserve Weekend Escape',
    to: '/rooms?type=Suite',
  },
  {
    icon: Clock,
    eyebrow: 'Extended Stay Perk',
    title: 'Stay longer, settle deeper',
    description:
      'Three nights or more unlock our direct-booking rate, daily breakfast, and a private hammam ritual for two.',
    perk: 'Save 15% · Daily breakfast · Spa ritual',
    cta: 'Plan an Extended Stay',
    to: '/rooms?type=Deluxe',
  },
]

export function HomePage() {
  useSeo({
    title: 'Caspian Seafront Luxury in Baku',
    description:
      'Reserve your stay at Caspian Horizon Hotel on Baku’s seafront. Sea-view suites, live room availability, verified guest reviews, and direct-booking rates.',
    path: '/',
  })

  const { data: rooms, isLoading, isError, refetch } = useGetRoomsQuery()
  const isSlow = useSlowRequest(isLoading, 3000)
  const [activeExperience, setActiveExperience] = useState<Experience | null>(
    null
  )
  const [quickViewRoom, setQuickViewRoom] = useState<Room | null>(null)
  const [quickViewOpen, setQuickViewOpen] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.16])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35])

  const adminFeaturedRooms =
    rooms?.filter((room) => room.isFeatured).slice(0, 3) ?? []
  const featuredRooms =
    adminFeaturedRooms.length > 0
      ? adminFeaturedRooms
      : rooms
          ?.filter((room) => room.type === 'Suite' || room.type === 'Penthouse')
          .slice(0, 3) ??
        rooms?.slice(0, 3) ??
        []

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(HOTEL_ADDRESS)
      toast.success('Hotel address copied to your clipboard.')
    } catch {
      toast.error('Unable to copy the address. Please select it manually.')
    }
  }

  return (
    <div>
      <section
        ref={heroRef}
        className="relative isolate flex min-h-[88vh] items-center overflow-hidden bg-navy"
      >
        <motion.div
          style={{ y: imageY, scale: imageScale }}
          className="absolute inset-0"
        >
          <SmartImage
            src={HOTEL_IMAGES.hero}
            alt="Caspian Horizon Hotel pool overlooking the sea"
            loading="eager"
            fetchPriority="high"
            containerClassName="h-full w-full opacity-75"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B132B]/85 via-[#0B132B]/65 to-[#0B132B]/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy/80 via-transparent to-navy/20" />

        <motion.div
          style={{ opacity: heroOpacity }}
          className="container relative z-10 py-20 sm:py-28 md:py-32"
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="max-w-3xl"
          >
            <motion.div variants={fadeUp}>
              <Badge
                variant="outline"
                className="mb-6 gap-2 border-white/25 bg-white/10 px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-ivory backdrop-blur"
              >
                <Star className="h-3 w-3 fill-champagne text-champagne" />
                Baku Boulevard · Five-star coastal luxury
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="text-balance font-serif text-4xl font-medium leading-[1.04] text-ivory sm:text-6xl lg:text-7xl"
            >
              Where the Caspian
              <span className="mt-1 block italic text-champagne">
                meets the horizon.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-xl text-base leading-8 text-ivory/75 md:text-lg"
            >
              Beachfront suites on Baku Boulevard with uninterrupted sea views,
              intuitive service, and direct-booking privileges: complimentary
              breakfast, flexible late checkout, and our best rate guaranteed.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-9 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="lg">
                <a href="#booking-bar">
                  Check availability
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border border-white/40 bg-white/15 text-white backdrop-blur-md hover:bg-white/25 hover:text-white"
              >
                <Link to="/floor-map">
                  Explore floor map
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-ivory/70"
            >
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-champagne" />
                Baku Boulevard, Azerbaijan
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-champagne" />
                Complimentary breakfast
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-champagne" />
                Late checkout on request
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-champagne" />
                Best rate guaranteed
              </span>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.8, ease: EASE_LUXE }}
          className="absolute bottom-36 right-8 z-10 hidden w-64 xl:block"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="rounded-2xl border border-white/15 bg-navy/55 p-5 text-ivory shadow-luxury-lg backdrop-blur-xl"
          >
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="h-3.5 w-3.5 fill-champagne text-champagne"
                />
              ))}
            </div>
            <p className="mt-3 font-serif text-xl leading-snug">
              Forbes 5-Star Luxury Resort
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-ivory/55">
              Baku Boulevard · Azerbaijan
            </p>
            <div className="mt-4 h-px bg-white/10" />
            <p className="mt-3 text-xs leading-5 text-ivory/60">
              “A serene architectural triumph on the Caspian shore.”
            </p>
          </motion.div>
        </motion.div>
      </section>

      <section className="relative z-20 -mt-24 pb-10">
        <div className="container">
          <SearchBar />
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-border bg-white/95 p-3 shadow-sm sm:grid-cols-4 sm:p-4">
            {DIRECT_BENEFITS.map(({ icon: Icon, title, detail }) => (
              <div
                key={title}
                className="flex items-start gap-2.5 rounded-xl px-1 py-1.5 sm:px-2"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-champagne/15 text-accent">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold leading-tight text-navy sm:text-xs">
                    {title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                    {detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
            <p>Best rate guaranteed when you reserve direct.</p>
            <Link
              to="/floor-map"
              className="flex items-center gap-1 font-semibold text-accent transition-colors hover:text-navy"
            >
              Explore live room availability
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="pb-16 pt-6">
        <div className="container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={staggerContainer}
            className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-white p-5 shadow-luxury md:grid-cols-4 md:p-7"
          >
            {STATS.map((stat) => (
              <motion.div key={stat.label} variants={fadeUp} className="text-center">
                <p className="font-serif text-3xl font-semibold text-navy md:text-4xl">
                  <AnimatedNumber
                    value={stat.value}
                    decimals={stat.decimals ?? 0}
                    suffix={stat.suffix}
                  />
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container">
          <SectionHeading
            eyebrow="Direct-booking offers"
            title="Stay a little longer"
            description="Thoughtful privileges reserved for guests who book directly with Caspian Horizon."
            action={
              <Button asChild variant="outline">
                <Link to="/rooms">
                  View all suites
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            }
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {STAY_OFFERS.map((offer, index) => {
              const Icon = offer.icon

              return (
                <Reveal key={offer.eyebrow} delay={index * 0.08}>
                  <motion.article
                    whileHover={{ y: -4 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    className={`relative h-full overflow-hidden rounded-2xl border p-6 shadow-sm sm:p-8 ${
                      index === 0
                        ? 'border-champagne/30 bg-navy text-ivory'
                        : 'border-border bg-ivory text-navy'
                    }`}
                  >
                    <span
                      className={`absolute -right-8 -top-10 h-32 w-32 rounded-full blur-2xl ${
                        index === 0 ? 'bg-champagne/20' : 'bg-champagne/15'
                      }`}
                    />
                    <div className="relative">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full ${
                          index === 0
                            ? 'bg-white/10 text-champagne'
                            : 'bg-white text-accent shadow-sm'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <p
                        className={`mt-5 text-[10px] font-bold uppercase tracking-[0.28em] ${
                          index === 0 ? 'text-champagne' : 'text-accent'
                        }`}
                      >
                        {offer.eyebrow}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                        {offer.title}
                      </h3>
                      <p
                        className={`mt-3 max-w-lg text-sm leading-7 ${
                          index === 0 ? 'text-ivory/65' : 'text-muted-foreground'
                        }`}
                      >
                        {offer.description}
                      </p>
                      <p
                        className={`mt-4 text-xs font-semibold ${
                          index === 0 ? 'text-ivory/80' : 'text-navy/75'
                        }`}
                      >
                        {offer.perk}
                      </p>
                      <Button
                        asChild
                        variant={index === 0 ? 'gold' : 'navy'}
                        className="mt-6"
                      >
                        <Link to={offer.to}>
                          {offer.cta}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </motion.article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container">
          <SectionHeading
            eyebrow="Curated accommodations"
            title="Featured suites & penthouses"
            description="Each residence is a study in calm: natural stone, warm timber, and uninterrupted views of the Caspian."
            action={
              <Button asChild variant="outline">
                <Link to="/rooms">
                  View all rooms
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            }
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {isLoading ? (
              <LuxuryLoadingState
                className="md:col-span-2 xl:col-span-3"
                slow={isSlow}
              />
            ) : null}

            {isError ? (
              <Card className="md:col-span-2 xl:col-span-3">
                <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                  <p className="text-muted-foreground">
                    We could not load our suites right now.
                  </p>
                  <Button onClick={() => refetch()}>Try again</Button>
                </CardContent>
              </Card>
            ) : null}

            {!isLoading && !isError
              ? featuredRooms.map((room, index) => (
                  <Reveal key={room._id} delay={index * 0.08}>
                    <RoomCard
                      room={room}
                      onQuickView={(selected) => {
                        setQuickViewRoom(selected)
                        setQuickViewOpen(true)
                      }}
                    />
                  </Reveal>
                ))
              : null}
          </div>
        </div>
      </section>

      <section id="location" className="scroll-mt-24 pb-24">
        <div className="container">
          <SectionHeading
            eyebrow="Location & arrival"
            title="On Baku Boulevard, moments from the Caspian"
            description="A seafront address with effortless connections to the airport, the old city, and Baku's most celebrated promenade."
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            <Reveal>
              <div className="relative overflow-hidden rounded-2xl border border-border bg-white shadow-luxury">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                      Caspian Horizon Promenade
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-navy">
                      Baku Boulevard &amp; Caspian Seafront
                    </p>
                  </div>
                  <Badge variant="secondary">Baku 1000</Badge>
                </div>
                <iframe
                  title="Interactive map showing Caspian Horizon Hotel on Baku Boulevard"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=49.8300%2C40.3630%2C49.8600%2C40.3790&amp;layer=mapnik&amp;marker=40.3712%2C49.8445"
                  className="h-[280px] w-full border-0 sm:h-[340px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/75 to-transparent p-4 pt-12">
                  <p className="flex items-center gap-2 text-xs font-semibold text-ivory">
                    <MapPin className="h-4 w-4 text-champagne" />
                    5 minutes on foot from the Caspian seafront
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="flex h-full flex-col gap-4">
                <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
                    Arrival desk
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-navy">
                    A personal welcome, however you arrive.
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {HOTEL_ADDRESS}
                  </p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="justify-start"
                      onClick={copyAddress}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy address
                    </Button>
                    <Button asChild variant="outline" className="justify-start">
                      <a href={HOTEL_PHONE_HREF}>
                        <Phone className="mr-2 h-4 w-4" />
                        Call concierge
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="justify-start">
                      <a
                        href={WHATSAPP_CONCIERGE}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle className="mr-2 h-4 w-4" />
                        WhatsApp
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="gold"
                      className="justify-start"
                      onClick={openGroupEnquiry}
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      Groups &amp; events
                    </Button>
                  </div>
                  <p className="mt-3 text-[11px] text-muted-foreground">
                    Concierge available 24/7 · {HOTEL_PHONE}
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-ivory p-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-accent shadow-sm">
                      <Accessibility className="h-4 w-4" />
                    </span>
                    <h3 className="font-serif text-xl font-semibold text-navy">
                      Accessibility highlights
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {ACCESSIBILITY_HIGHLIGHTS.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {ARRIVAL_DISTANCES.map(({ icon: Icon, title, detail }) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-champagne">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy">{title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="container">
          <SectionHeading
            eyebrow="The Caspian experience"
            title="Days shaped around your pleasure"
            description="Four signature experiences, each composed with the same care as the suites themselves. Select one to discover the full story."
            align="center"
          />

          <div className="mt-11 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {EXPERIENCES.map((experience, index) => {
              const Icon = experience.icon

              return (
                <Reveal key={experience.title} delay={index * 0.07}>
                  <motion.button
                    type="button"
                    onClick={() => setActiveExperience(experience)}
                    whileHover={{ y: -6 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="group relative h-[420px] w-full overflow-hidden rounded-2xl text-left shadow-luxury"
                  >
                    <SmartImage
                      src={experience.image}
                      alt={experience.title}
                      containerClassName="absolute inset-0"
                      imageClassName="transition-[transform,opacity] duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-ivory">
                      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur">
                        <Icon className="h-5 w-5 text-champagne" strokeWidth={1.5} />
                      </span>
                      <h3 className="font-serif text-2xl font-semibold">
                        {experience.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-xs leading-6 text-ivory/65">
                        {experience.short}
                      </p>
                      <span className="mt-4 flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-champagne">
                        Discover
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </motion.button>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="overflow-hidden rounded-[2rem] shadow-luxury">
              <SmartImage
                src={HOTEL_IMAGES.lobby}
                alt="Caspian Horizon lobby"
                containerClassName="aspect-[4/3] w-full"
              />
            </div>
            <div className="absolute -bottom-8 -right-4 hidden max-w-[15rem] rounded-2xl bg-navy p-5 text-ivory shadow-luxury md:block">
              <p className="font-serif text-3xl text-champagne">
                <AnimatedNumber value={12} />
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ivory/60">
                Signature rooms
              </p>
              <p className="mt-3 text-xs leading-5 text-ivory/70">
                Across three intimately scaled floors.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <SectionHeading
              eyebrow="A quieter kind of luxury"
              title="Arrive as a guest. Leave feeling known."
              description="Caspian Horizon is designed to feel like a private residence by the sea — unhurried, deeply personal, and quietly extraordinary. Our team learns the rhythm of your stay and disappears into the details."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                'Private butler service on every suite floor',
                'Daily seasonal fruit and mineral water',
                'Complimentary airport meet & greet',
                'Priority spa and dining reservations',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-border/70 bg-white p-4 text-sm text-navy/80"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </div>
              ))}
            </div>
            <Button asChild className="mt-7">
              <Link to="/rooms">Find your suite</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      <TestimonialsCarousel />

      <section className="py-24">
        <div className="container grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-accent">
              Before you arrive
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium text-navy md:text-5xl">
              A few quiet details
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
              Everything you may wish to know before your stay. For anything
              else, the concierge is available around the clock.
            </p>
            <div className="mt-7 rounded-2xl border border-border bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-champagne">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy">
                    Prefer a personal answer?
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Our concierge replies within minutes.
                  </p>
                </div>
              </div>
              <Button asChild variant="outline" className="mt-4 w-full">
                <a href="tel:+994125550120">Call +994 12 555 01 20</a>
              </Button>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <FaqAccordion />
          </Reveal>
        </div>
      </section>

      <section className="relative isolate overflow-hidden py-24">
        <SmartImage
          src={HOTEL_IMAGES.terrace}
          alt="Seaside terrace at dusk"
          containerClassName="absolute inset-0"
        />
        <div className="absolute inset-0 bg-[#0B132B]/75" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,19,43,0.95)_0%,rgba(11,19,43,0.55)_58%,transparent_100%)]" />
        <div className="container relative z-10 text-center">
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-[#0B132B]/55 px-4 py-10 shadow-luxury-lg backdrop-blur-md sm:px-8">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-champagne">
              Your stay begins here
            </p>
            <h2 className="mx-auto max-w-2xl text-balance font-serif text-4xl font-medium text-ivory md:text-5xl">
              Reserve a suite with a view that stays with you.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-ivory/90 md:text-base">
              Our concierge will tailor every detail, from your arrival transfer to
              the exact temperature of your evening bath.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild variant="gold" size="lg">
                <Link to="/floor-map">
                  Check availability
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full border border-[#C5A059]/60 bg-[#0B132B]/85 px-6 py-3 text-white hover:bg-[#0B132B] hover:text-white"
              >
                <Link to="/register">Create an account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Dialog
        open={Boolean(activeExperience)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveExperience(null)
          }
        }}
      >
        <DialogContent className="max-w-4xl overflow-hidden p-0">
          {activeExperience ? (
            <div className="grid md:grid-cols-[1.05fr_0.95fr]">
              <div className="relative min-h-64 overflow-hidden bg-navy md:min-h-full">
                <SmartImage
                  src={activeExperience.image}
                  alt={activeExperience.title}
                  containerClassName="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent md:bg-gradient-to-r" />
                <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-navy backdrop-blur">
                  <Clock className="h-3 w-3 text-accent" />
                  {activeExperience.hours}
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">
                  Signature experience
                </p>
                <DialogTitle className="mt-2 text-3xl">
                  {activeExperience.title}
                </DialogTitle>
                <DialogDescription className="mt-3 text-sm leading-7">
                  {activeExperience.description}
                </DialogDescription>
                <div className="mt-5 flex flex-wrap gap-2">
                  {activeExperience.highlights.map((highlight) => (
                    <Badge key={highlight} variant="secondary" className="font-medium">
                      {highlight}
                    </Badge>
                  ))}
                </div>
                <div className="mt-7 grid gap-2 sm:grid-cols-2">
                  <Button asChild variant="gold" onClick={() => setActiveExperience(null)}>
                    <Link to="/rooms">Add to stay</Link>
                  </Button>
                  <Button variant="outline" onClick={() => setActiveExperience(null)}>
                    Keep exploring
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <QuickViewDialog
        room={quickViewRoom}
        open={quickViewOpen}
        onOpenChange={setQuickViewOpen}
        onBooked={(booking) => {
          setConfirmedBooking(booking)
          setConfirmationOpen(true)
        }}
      />

      <BookingConfirmationDialog
        booking={confirmedBooking}
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
      />
    </div>
  )
}
