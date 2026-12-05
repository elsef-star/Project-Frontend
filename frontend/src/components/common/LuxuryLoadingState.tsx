import { motion } from 'framer-motion'
import { Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LuxuryLoadingStateProps {
  className?: string
  compact?: boolean
  slow?: boolean
}

export function LuxuryLoadingState({
  className,
  compact = false,
  slow = false,
}: LuxuryLoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-border/70 bg-white/85 px-6 text-center shadow-sm backdrop-blur',
        compact ? 'py-10' : 'py-16',
        className
      )}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne/40 bg-navy shadow-gold"
      >
        <Crown className="h-6 w-6 text-champagne" strokeWidth={1.5} />
      </motion.div>

      <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: index * 0.18,
              ease: 'easeInOut',
            }}
            className="h-1.5 w-1.5 rounded-full bg-champagne"
          />
        ))}
      </div>

      <p className="mt-4 max-w-xl font-serif text-xl font-semibold text-navy sm:text-2xl">
        Preparing Caspian Horizon Suites &amp; Live Availability…
      </p>
      <p className="mt-2 max-w-md text-xs leading-5 text-muted-foreground sm:text-sm">
        Our concierge is waking the reservations desk and curating your suites.
        This can take a few moments on a first visit.
      </p>
      {slow ? (
        <p
          className="mt-4 rounded-full border border-champagne/40 bg-champagne/10 px-4 py-1.5 text-xs font-semibold text-navy"
          role="status"
        >
          Waking up server, please wait a moment…
        </p>
      ) : null}
    </div>
  )
}
