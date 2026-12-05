import { Cookie, Database, Lock, Mail, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSeo } from '@/hooks/useSeo'
import { openCookieSettings } from '@/lib/cookies'

const PRINCIPLES = [
  {
    icon: Database,
    title: 'What we collect',
    description:
      'Reservation details you provide — name, email, stay dates, room preference, and guest count — plus account information for signed-in guests.',
  },
  {
    icon: Lock,
    title: 'How we protect it',
    description:
      'Booking and sign-in data are transmitted over encrypted connections and access is limited to authorised reservations and operations staff.',
  },
  {
    icon: ShieldCheck,
    title: 'How we use it',
    description:
      'Your details are used to confirm stays, provide concierge support, prevent fraud, and improve the clarity of our booking experience.',
  },
]

export function PrivacyPage() {
  useSeo({
    title: 'Privacy & Cookies',
    description: 'How Caspian Horizon Hotel handles guest information and cookies.',
    path: '/privacy',
  })

  return (
    <div className="bg-ivory">
      <section className="border-b border-border bg-navy py-16 text-ivory sm:py-20">
        <div className="container max-w-4xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-champagne">
            Privacy &amp; data notice
          </p>
          <h1 className="mt-4 text-balance font-serif text-4xl font-medium sm:text-5xl">
            Your stay, your data, your choices.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-ivory/65 sm:text-base">
            Caspian Horizon Hotel collects only what is needed to deliver a
            secure, personal, and seamless reservation experience. This notice
            explains how guest data and cookies are handled.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button variant="gold" onClick={openCookieSettings}>
              <Cookie className="mr-2 h-4 w-4" />
              Manage cookie preferences
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/25 bg-white/5 text-ivory hover:bg-white/10 hover:text-ivory"
            >
              <Link to="/rooms">Explore suites</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container max-w-4xl space-y-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {PRINCIPLES.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-champagne/15 text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-serif text-xl font-semibold text-navy">
                  {title}
                </h2>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>

          <div className="space-y-8 rounded-2xl border border-border bg-white p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-navy">
                Cookies we use
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Cookies are small files stored on your device. Essential cookies
                keep sign-in, availability checks, and reservations working.
                Analytics and marketing cookies are optional and activated only
                after you accept them.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <div className="grid gap-px bg-border sm:grid-cols-[0.8fr_1.2fr]">
                <div className="bg-ivory p-4">
                  <p className="text-sm font-semibold text-navy">Essential</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Always active. Required for secure booking and account access.
                  </p>
                </div>
                <div className="bg-white p-4">
                  <p className="text-sm font-semibold text-navy">
                    Analytics &amp; marketing
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Optional. Used to understand site performance and share
                    relevant seasonal offers. You may withdraw consent at any time.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold text-navy">
                Your choices and rights
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                <li>Change or withdraw optional cookie consent at any time.</li>
                <li>
                  Request access to, correction of, or deletion of your guest
                  account data.
                </li>
                <li>
                  Ask how reservation data is stored or contact us about a privacy
                  concern.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-champagne/30 bg-champagne/10 p-5">
              <p className="flex items-center gap-2 font-serif text-xl font-semibold text-navy">
                <Mail className="h-5 w-5 text-accent" />
                Contact the privacy team
              </p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Caspian Horizon Promenade, Baku 1000, Azerbaijan
                <br />
                privacy@caspianhorizon.com · +994 12 555 01 20
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={openCookieSettings}
              >
                <Cookie className="mr-2 h-4 w-4" />
                Open cookie settings
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Last updated December 2026.
          </p>
        </div>
      </section>
    </div>
  )
}
