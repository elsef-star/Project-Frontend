import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EASE_LUXE } from '@/lib/motion'

export function ConciergeWidget() {
  const [open, setOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)

  return (
    <>
      <div className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-3 sm:right-6">
        <AnimatePresence>
          {open ? (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={{ duration: 0.28, ease: EASE_LUXE }}
              className="w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-border bg-white shadow-luxury-lg"
            >
              <div className="relative overflow-hidden bg-navy p-5 text-ivory">
                <div className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-champagne/20 blur-2xl" />
                <div className="relative flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-champagne">
                      At your service
                    </p>
                    <p className="mt-1 font-serif text-2xl">Caspian Concierge</p>
                    <p className="mt-1 text-xs text-ivory/60">
                      Available 24 hours, every day.
                    </p>
                  </div>
                  <Sparkles className="h-5 w-5 text-champagne" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3">
                <a
                  href="https://wa.me/994125550120"
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-xl border border-border bg-ivory p-3 transition hover:border-accent/60 hover:bg-secondary"
                >
                  <MessageCircle className="h-5 w-5 text-emerald-600" />
                  <p className="mt-2 text-sm font-semibold text-navy">WhatsApp</p>
                  <p className="text-[11px] text-muted-foreground">Message concierge</p>
                </a>
                <a
                  href="tel:+994125550120"
                  className="group rounded-xl border border-border bg-ivory p-3 transition hover:border-accent/60 hover:bg-secondary"
                >
                  <Phone className="h-5 w-5 text-sky-600" />
                  <p className="mt-2 text-sm font-semibold text-navy">Call desk</p>
                  <p className="text-[11px] text-muted-foreground">+994 12 555 01 20</p>
                </a>
                <Link
                  to="/floor-map"
                  onClick={() => setOpen(false)}
                  className="group rounded-xl border border-border bg-ivory p-3 transition hover:border-accent/60 hover:bg-secondary"
                >
                  <MapPin className="h-5 w-5 text-accent" />
                  <p className="mt-2 text-sm font-semibold text-navy">Floor map</p>
                  <p className="text-[11px] text-muted-foreground">Find your suite</p>
                </Link>
                <button
                  type="button"
                  onClick={() => setInfoOpen(true)}
                  className="rounded-xl border border-border bg-ivory p-3 text-left transition hover:border-accent/60 hover:bg-secondary"
                >
                  <Clock className="h-5 w-5 text-violet-600" />
                  <p className="mt-2 text-sm font-semibold text-navy">Check-in</p>
                  <p className="text-[11px] text-muted-foreground">Arrival details</p>
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-border px-4 py-3">
                <p className="text-[11px] text-muted-foreground">
                  Direct line to the front desk
                </p>
                <a
                  href="tel:+994125550120"
                  className="flex items-center gap-1 text-[11px] font-bold text-accent"
                >
                  Call now
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => setOpen((current) => !current)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          className="relative flex items-center gap-2 rounded-full border border-champagne/40 bg-navy px-4 py-3 text-sm font-semibold text-ivory shadow-luxury-lg"
          aria-expanded={open}
          aria-label="Open concierge help"
        >
          {open ? (
            <X className="h-5 w-5 text-champagne" />
          ) : (
            <MessageCircle className="h-5 w-5 text-champagne" />
          )}
          <span className="hidden sm:inline">{open ? 'Close' : 'Concierge'}</span>
          {!open ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-navy bg-emerald-500" />
            </span>
          ) : null}
        </motion.button>
      </div>

      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Arrival &amp; check-in</DialogTitle>
            <DialogDescription>
              Everything you need for a seamless arrival at Caspian Horizon.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="rounded-xl border border-border bg-ivory p-4">
              <p className="font-semibold text-navy">Check-in from 3:00 PM</p>
              <p className="mt-1 text-muted-foreground">
                Early arrival can be arranged subject to availability. Your suite
                will be prepared with chilled Caspian mineral water and a seasonal
                welcome amenity.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-ivory p-4">
              <p className="font-semibold text-navy">Check-out by 12:00 PM</p>
              <p className="mt-1 text-muted-foreground">
                Late check-out is available on request. Our concierge can hold
                luggage and arrange a private car to the airport.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-ivory p-4">
              <p className="font-semibold text-navy">Arrival transfer</p>
              <p className="mt-1 text-muted-foreground">
                Share your flight details with the concierge and we will meet you
                at Heydar Aliyev International Airport.
              </p>
            </div>
          </div>
          <Button variant="gold" onClick={() => setInfoOpen(false)}>
            Thank you
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}
