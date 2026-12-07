import { useEffect, useState, type FormEvent } from 'react'
import { AtSign, Camera, Check, MapPin, Phone, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { CaspianLogo } from '@/components/common/CaspianLogo'
import { ConciergeMessageDialog } from '@/components/common/ConciergeMessageDialog'
import { ImageLightbox } from '@/components/common/ImageLightbox'
import { Button } from '@/components/ui/button'
import { openCookieSettings } from '@/lib/cookies'
import { openGroupEnquiry } from '@/lib/enquiry'
import { HOTEL_IMAGES } from '@/lib/images'
import { useAppSelector } from '@/store/hooks'

const CURRENT_YEAR = new Date().getFullYear()
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CONCIERGE_EMAIL = 'concierge@caspianhorizon.az'

const GALLERY_IMAGES = [
  HOTEL_IMAGES.pool,
  HOTEL_IMAGES.spa,
  HOTEL_IMAGES.dining,
  HOTEL_IMAGES.suite,
  HOTEL_IMAGES.terrace,
  HOTEL_IMAGES.coastal,
]

function getBakuTime(): string {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Baku',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function Footer() {
  const user = useAppSelector((state) => state.auth.user)
  const [email, setEmail] = useState('')
  const [joining, setJoining] = useState(false)
  const [joined, setJoined] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [conciergeOpen, setConciergeOpen] = useState(false)
  const [bakuTime, setBakuTime] = useState(getBakuTime)

  useEffect(() => {
    const timer = window.setInterval(() => setBakuTime(getBakuTime()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  const handleNewsletter = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!EMAIL_PATTERN.test(email.trim())) {
      toast.error('Please enter a valid email address.')
      return
    }

    setJoining(true)

    await new Promise((resolve) => window.setTimeout(resolve, 700))

    try {
      window.localStorage.setItem(
        'caspian-horizon-newsletter',
        JSON.stringify({ email: email.trim(), joinedAt: new Date().toISOString() })
      )
    } catch {
      toast.error('We could not save your subscription. Please try again.')
      setJoining(false)
      return
    }

    setJoining(false)
    setJoined(true)
    setEmail('')
    toast.success(
      'Welcome to Caspian Horizon Privé — 10% off code CASPIAN10 unlocked!'
    )
  }

  const copyConciergeEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONCIERGE_EMAIL)
      toast.success('Concierge email copied to your clipboard.')
    } catch {
      toast.error('Unable to copy the email. Please select it manually.')
    }
  }

  return (
    <footer className="border-t border-border bg-navy text-ivory">
      <div className="border-b border-white/10">
        <div className="container flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/70 sm:justify-end">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Baku • Live Time {bakuTime}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
            15°C Clear Sea Breeze
          </span>
        </div>
      </div>

      <div className="container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <CaspianLogo withWordmark className="[&_span]:text-ivory [&_.text-muted-foreground]:text-ivory/50" />
          <p className="max-w-xs text-sm leading-7 text-ivory/65">
            A refined coastal sanctuary where contemporary design meets the
            timeless calm of the Caspian shore.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              title="Hotel photo gallery"
              aria-label="Open hotel photo gallery"
              onClick={() => setGalleryOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-ivory/70 transition-all hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <Camera className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Copy concierge email"
              aria-label="Copy concierge email address"
              onClick={copyConciergeEmail}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-ivory/70 transition-all hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <AtSign className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Message the concierge"
              aria-label="Open direct concierge message"
              onClick={() => setConciergeOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-ivory/70 transition-all hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-champagne">
            Explore
          </p>
          <div className="flex flex-col gap-3 text-sm text-ivory/70">
            <Link className="transition-colors hover:text-champagne" to="/rooms">
              Rooms &amp; Suites
            </Link>
            <Link className="transition-colors hover:text-champagne" to="/gallery">
              Photo Gallery
            </Link>
            <Link className="transition-colors hover:text-champagne" to="/about">
              About &amp; Location
            </Link>
            <Link className="transition-colors hover:text-champagne" to="/contact">
              Contact
            </Link>
            <Link className="transition-colors hover:text-champagne" to="/floor-map">
              Interactive Floor Map
            </Link>
            <Link className="transition-colors hover:text-champagne" to="/my-bookings">
              My Bookings
            </Link>
            <button
              type="button"
              className="text-left transition-colors hover:text-champagne"
              onClick={openGroupEnquiry}
            >
              Groups, Events &amp; Extended Stays
            </button>
            {user?.role === 'admin' ? (
              <Link className="transition-colors hover:text-champagne" to="/admin">
                Admin Dashboard
              </Link>
            ) : null}
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-champagne">
            Concierge
          </p>
          <div className="space-y-3 text-sm text-ivory/70">
            <a
              href="/#location"
              className="flex items-start gap-2 transition-colors hover:text-champagne"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
              Caspian Horizon Promenade, Baku 1000, Azerbaijan
            </a>
            <a
              href="tel:+994125550120"
              className="flex items-center gap-2 transition-colors hover:text-champagne"
            >
              <Phone className="h-4 w-4 shrink-0 text-champagne" />
              +994 12 555 01 20
            </a>
            <button
              type="button"
              onClick={copyConciergeEmail}
              className="transition-colors hover:text-champagne"
              title="Copy concierge email"
            >
              {CONCIERGE_EMAIL}
            </button>
            <p className="text-ivory/50">Reservations open 24 hours</p>
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-champagne">
            Stay Inspired
          </p>
          <p className="text-sm leading-7 text-ivory/65">
            Receive seasonal offers, private events, and suite releases from
            Caspian Horizon.
          </p>
          <form
            onSubmit={handleNewsletter}
            aria-label="Join Caspian Horizon Privé newsletter"
            className="mt-4 flex overflow-hidden rounded-full border border-white/15 bg-white/5"
          >
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setJoined(false)
              }}
              placeholder="Your email address"
              aria-label="Email address"
              className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm text-ivory outline-none placeholder:text-ivory/40"
            />
            <Button
              type="submit"
              disabled={joining}
              className="rounded-none bg-champagne px-4 text-xs font-bold uppercase tracking-wider text-navy transition-colors hover:bg-champagne/90"
            >
              {joining ? 'Joining…' : 'Join'}
            </Button>
          </form>
          {joined ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Check className="h-3.5 w-3.5" />
              You’re in. Use CASPIAN10 for 10% off.
            </p>
          ) : null}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-3 py-5 text-xs text-ivory/45 md:flex-row">
          <p>© {CURRENT_YEAR} Caspian Horizon Hotel. All rights reserved.</p>
          <nav
            aria-label="Legal and privacy"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
          >
            <Link
              to="/privacy"
              className="transition-colors hover:text-champagne"
            >
              Privacy &amp; data notice
            </Link>
            <button
              type="button"
              onClick={openCookieSettings}
              className="transition-colors hover:text-champagne"
            >
              Cookie settings
            </button>
            <span className="hidden text-ivory/30 sm:inline">Crafted for extraordinary stays.</span>
          </nav>
        </div>
      </div>

      <ImageLightbox
        images={GALLERY_IMAGES}
        alt="Caspian Horizon signature gallery"
        open={galleryOpen}
        onOpenChange={setGalleryOpen}
      />
      <ConciergeMessageDialog open={conciergeOpen} onOpenChange={setConciergeOpen} />
    </footer>
  )
}
