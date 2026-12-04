import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cookie, Lock, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  readCookieConsent,
  saveCookieConsent,
  type CookieChoice,
  type CookieConsent as CookieConsentRecord,
} from '@/lib/cookies'
import { cn } from '@/lib/utils'

const EMPTY_CHOICE: CookieChoice = {
  analytics: false,
  marketing: false,
}

interface PreferenceRowProps {
  title: string
  description: string
  checked: boolean
  locked?: boolean
  onToggle?: () => void
}

function PreferenceRow({
  title,
  description,
  checked,
  locked = false,
  onToggle,
}: PreferenceRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-white p-4">
      <div>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-navy">
          {locked ? <Lock className="h-3.5 w-3.5 text-accent" /> : null}
          {title}
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={`${title} cookies`}
        disabled={locked}
        onClick={onToggle}
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          checked ? 'bg-champagne' : 'bg-muted',
          locked && 'cursor-not-allowed opacity-70'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  )
}

export function CookieConsent() {
  const [consent, setConsent] = useState<CookieConsentRecord | null>(() =>
    readCookieConsent()
  )
  const [dialogOpen, setDialogOpen] = useState(false)
  const [draft, setDraft] = useState<CookieChoice>(() => {
    const saved = readCookieConsent()
    return saved
      ? { analytics: saved.analytics, marketing: saved.marketing }
      : EMPTY_CHOICE
  })

  useEffect(() => {
    const handleOpen = () => {
      setDraft(
        consent
          ? { analytics: consent.analytics, marketing: consent.marketing }
          : EMPTY_CHOICE
      )
      setDialogOpen(true)
    }

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen)

    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen)
    }
  }, [consent])

  const applyChoice = (choice: CookieChoice) => {
    const saved = saveCookieConsent(choice)
    setConsent(saved)
    setDialogOpen(false)
  }

  const customize = () => {
    setDraft(
      consent
        ? { analytics: consent.analytics, marketing: consent.marketing }
        : EMPTY_CHOICE
    )
    setDialogOpen(true)
  }

  return (
    <>
      <AnimatePresence>
        {!consent && !dialogOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-5"
            role="region"
            aria-label="Cookie consent"
          >
            <div className="container max-w-5xl">
              <div className="rounded-2xl border border-champagne/30 bg-navy/95 p-4 text-ivory shadow-luxury-lg backdrop-blur-xl sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex max-w-2xl gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-champagne">
                      <Cookie className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-champagne">
                        Your privacy
                      </p>
                      <h2 className="mt-1 font-serif text-xl font-semibold">
                        A considered stay starts with clear choices.
                      </h2>
                      <p className="mt-2 text-xs leading-6 text-ivory/65 sm:text-sm">
                        We use essential cookies to keep bookings and sign-in
                        secure. With your consent, analytics and marketing cookies
                        help us improve the experience and share relevant offers.
                      </p>
                      <Link
                        to="/privacy"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-champagne underline-offset-4 hover:underline"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Privacy &amp; data notice
                      </Link>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                    <Button
                      variant="gold"
                      onClick={() =>
                        applyChoice({ analytics: true, marketing: true })
                      }
                    >
                      Accept all
                    </Button>
                    <Button
                      variant="outline"
                      className="border-white/25 bg-white/5 text-ivory hover:bg-white/10 hover:text-ivory"
                      onClick={() => applyChoice(EMPTY_CHOICE)}
                    >
                      Essential only
                    </Button>
                    <Button
                      variant="ghost"
                      className="text-ivory/75 hover:bg-white/10 hover:text-ivory"
                      onClick={customize}
                    >
                      Customize
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Cookie preferences</DialogTitle>
            <DialogDescription>
              Choose how Caspian Horizon may use cookies beyond those required to
              operate the hotel booking experience.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <PreferenceRow
              title="Essential cookies"
              description="Required for secure sign-in, reservations, availability checks, and fraud prevention. These cannot be disabled."
              checked
              locked
            />
            <PreferenceRow
              title="Analytics cookies"
              description="Help us understand which suites and pages guests explore so we can improve navigation and performance."
              checked={draft.analytics}
              onToggle={() =>
                setDraft((current) => ({
                  ...current,
                  analytics: !current.analytics,
                }))
              }
            />
            <PreferenceRow
              title="Marketing cookies"
              description="Allow us to measure campaigns and share relevant seasonal offers. You can change this at any time."
              checked={draft.marketing}
              onToggle={() =>
                setDraft((current) => ({
                  ...current,
                  marketing: !current.marketing,
                }))
              }
            />
          </div>

          <p className="text-xs leading-5 text-muted-foreground">
            Your choice is stored on this device. Essential cookies remain active
            so bookings continue to work. Read the{' '}
            <Link
              to="/privacy"
              onClick={() => setDialogOpen(false)}
              className="font-semibold text-navy underline underline-offset-4"
            >
              privacy &amp; data notice
            </Link>
            .
          </p>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="gold" onClick={() => applyChoice(draft)}>
              Save preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
