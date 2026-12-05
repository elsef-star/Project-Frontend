import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { EASE_LUXE } from '@/lib/motion'
import { cn } from '@/lib/utils'

const FAQS = [
  {
    question: 'What are your check-in and check-out times?',
    answer:
      'Check-in begins at 2:00 PM and check-out is at 12:00 PM. Early arrival and late departure can be arranged subject to availability. Share your flight details with the concierge and we will prepare the suite around your schedule.',
  },
  {
    question: 'Is Caspian Spa access included in every stay?',
    answer:
      'Every suite includes access to the thermal suite, hammam, and relaxation lounge. Private rituals, couples treatments, and the signature Caspian mineral journey can be reserved through the spa concierge. Spa access can also be added to your booking as an enhancement.',
  },
  {
    question: 'Can you arrange airport pickup and private transfers?',
    answer:
      'Yes. Our chauffeur service meets guests at Heydar Aliyev International Airport and can be added during reservation. We also arrange private cars, yacht transfers, and full-day drivers. Share your arrival time at least 24 hours in advance for seamless service.',
  },
  {
    question: 'What is your cancellation policy?',
    answer:
      'Reservations may be cancelled without charge up to 48 hours before arrival. Cancellations within 48 hours may incur one night’s room rate. Peak dates and specialty suites may carry bespoke terms, which are confirmed at the time of booking.',
  },
  {
    question: 'Is parking available at the hotel?',
    answer:
      'Yes. Secure on-site parking is complimentary for in-house guests, with a covered arrival bay at the main entrance. Valet service is available daily from 07:00 to 23:00, and electric-vehicle charging can be reserved through the concierge.',
  },
  {
    question: 'Are children and pets welcome?',
    answer:
      'Children are warmly welcomed, and our team can prepare connecting suites, cribs, and tailored dining. Small pets are accepted in selected garden-level rooms by prior arrangement. Contact the concierge so we can prepare the appropriate suite.',
  },
]

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-white">
      {FAQS.map((faq, index) => {
        const isOpen = openIndex === index

        return (
          <div key={faq.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-ivory sm:px-6"
              aria-expanded={isOpen}
            >
              <span className="font-serif text-lg font-semibold text-navy sm:text-xl">
                {faq.question}
              </span>
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                  isOpen
                    ? 'rotate-45 border-accent bg-accent text-navy'
                    : 'border-border text-accent'
                )}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE_LUXE }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-6 text-sm leading-7 text-muted-foreground sm:px-6">
                    {faq.answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
