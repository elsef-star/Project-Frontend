import { motion } from 'framer-motion'
import { detectCardBrand } from '@/lib/payment'

interface CreditCardPreviewProps {
  cardNumber: string
  cardholderName: string
  expiry: string
  cvv: string
  flipped: boolean
}

function BrandBadge({ brand }: { brand: ReturnType<typeof detectCardBrand> }) {
  if (brand === 'visa') {
    return (
      <span className="rounded-md bg-white px-2 py-1 font-serif text-sm font-bold italic tracking-tight text-navy shadow-sm">
        VISA
      </span>
    )
  }

  if (brand === 'mastercard') {
    return (
      <span className="flex items-center gap-1.5 rounded-md bg-white px-2 py-1 shadow-sm">
        <span className="flex -space-x-1.5">
          <span className="h-3.5 w-3.5 rounded-full bg-[#EB001B]" />
          <span className="h-3.5 w-3.5 rounded-full bg-[#F79E1B] opacity-90" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-wide text-navy">
          Mastercard
        </span>
      </span>
    )
  }

  return (
    <span className="rounded-md border border-white/30 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-ivory/70">
      Card
    </span>
  )
}

export function CreditCardPreview({
  cardNumber,
  cardholderName,
  expiry,
  cvv,
  flipped,
}: CreditCardPreviewProps) {
  const brand = detectCardBrand(cardNumber)

  return (
    <div
      className="mx-auto w-full max-w-[360px] [perspective:1400px]"
      aria-hidden="true"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-[206px] w-full [transform-style:preserve-3d] sm:h-[220px]"
      >
        <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-champagne/40 bg-[linear-gradient(135deg,#162446_0%,#0B132B_45%,#1B2C55_100%)] p-5 text-ivory shadow-gold [backface-visibility:hidden]">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border border-champagne/15" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-52 w-52 rounded-full border border-champagne/10" />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="font-serif text-sm font-semibold tracking-[0.18em] text-champagne">
                CASPIAN HORIZON
              </p>
              <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.35em] text-ivory/50">
                Private Guest Card
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-6 w-8 rounded-md border border-champagne/45 bg-[linear-gradient(135deg,#e7cd93,#a67c32)] shadow-inner" />
              <BrandBadge brand={brand} />
            </div>
          </div>

          <p className="relative mt-3 font-mono text-lg tracking-[0.14em] text-ivory sm:text-xl">
            {cardNumber || '•••• •••• •••• ••••'}
          </p>

          <div className="relative flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-[0.24em] text-ivory/45">
                Cardholder
              </p>
              <p className="mt-1 truncate font-serif text-sm uppercase tracking-wide text-ivory">
                {cardholderName || 'YOUR NAME HERE'}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[8px] font-bold uppercase tracking-[0.24em] text-ivory/45">
                Valid thru
              </p>
              <p className="mt-1 font-mono text-sm tracking-widest text-ivory">
                {expiry || 'MM/YY'}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 overflow-hidden rounded-2xl border border-champagne/40 bg-[linear-gradient(135deg,#162446_0%,#0B132B_45%,#1B2C55_100%)] text-ivory shadow-gold [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="mt-6 h-11 w-full bg-[#060A18]" />
          <div className="px-5 pt-5">
            <div className="flex items-center gap-3">
              <div className="h-9 flex-1 rounded bg-[repeating-linear-gradient(180deg,#f3efe6_0px,#f3efe6_3px,#d8d1c1_4px,#d8d1c1_5px)] px-3 text-right font-serif text-base italic text-navy/80">
                {cardholderName || 'Authorised signature'}
              </div>
              <div className="flex h-9 w-16 items-center justify-center rounded bg-white font-mono text-sm tracking-widest text-navy">
                {cvv || '•••'}
              </div>
            </div>
            <p className="mt-3 text-[8px] font-semibold uppercase tracking-[0.28em] text-ivory/45">
              Security code · never shared with the hotel
            </p>
            <div className="mt-6 flex justify-end">
              <BrandBadge brand={brand} />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
