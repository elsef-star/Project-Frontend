import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Coffee,
  CreditCard,
  Loader2,
  Plane,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { CreditCardPreview } from '@/components/booking/CreditCardPreview'
import { DateRangePicker } from '@/components/booking/DateRangePicker'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { stayConflicts } from '@/lib/dateAvailability'
import { getApiErrorMessage, getApiErrorStatus } from '@/lib/errors'
import {
  formatDate,
  isValidStay,
  nightsBetween,
} from '@/lib/format'
import { useCurrency } from '@/hooks/useCurrency'
import {
  detectCardBrand,
  formatCardNumber,
  formatCvv,
  formatExpiry,
  isCardNumberComplete,
  isCvvComplete,
  isExpiryComplete,
} from '@/lib/payment'
import { calculatePromoDiscount, getPromoCode, normalizePromoCode } from '@/lib/promo'
import { cn } from '@/lib/utils'
import { openBookingVoucher } from '@/lib/voucher'
import { useAppSelector } from '@/store/hooks'
import { useCreateBookingMutation } from '@/store/api/bookingsApi'
import type {
  Booking,
  BookingExtras,
  BookedDateRange,
  PaymentMethod,
  PaymentStatus,
  Room,
} from '@/types'

interface BookingFormProps {
  room: Room
  checkIn: string
  checkOut: string
  guests: number
  onCheckInChange: (value: string) => void
  onCheckOutChange: (value: string) => void
  onGuestsChange: (value: number) => void
  showDateFields?: boolean
  bookedDates?: BookedDateRange[]
  onBooked?: (booking: Booking) => void
}

interface ExtraOption {
  key: keyof BookingExtras
  label: string
  description: string
  price: string
  icon: LucideIcon
}

const extraOptions: ExtraOption[] = [
  {
    key: 'breakfast',
    label: 'Breakfast',
    description: 'Chef-curated morning buffet',
    price: '+$25 / night',
    icon: Coffee,
  },
  {
    key: 'airportTransfer',
    label: 'Airport Transfer',
    description: 'Private chauffeur, one-way',
    price: '+$50 flat',
    icon: Plane,
  },
  {
    key: 'spaAccess',
    label: 'Spa Access',
    description: 'Caspian Spa thermal journey',
    price: '+$40 / night',
    icon: Sparkles,
  },
]

export function BookingForm({
  room,
  checkIn,
  checkOut,
  guests,
  onCheckInChange,
  onCheckOutChange,
  onGuestsChange,
  showDateFields = true,
  bookedDates = [],
  onBooked,
}: BookingFormProps) {
  const { formatCurrency, formatCurrencyDetailed } = useCurrency()
  const token = useAppSelector((state) => state.auth.token)
  const user = useAppSelector((state) => state.auth.user)
  const navigate = useNavigate()
  const location = useLocation()
  const [extras, setExtras] = useState<BookingExtras>({
    breakfast: false,
    airportTransfer: false,
    spaAccess: false,
  })
  const [specialRequests, setSpecialRequests] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_at_hotel')
  const [cardNumber, setCardNumber] = useState('')
  const [cardholderName, setCardholderName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [cardFieldFocus, setCardFieldFocus] = useState<'front' | 'cvv'>('front')
  const [promoInput, setPromoInput] = useState('')
  const [createBooking, { isLoading }] = useCreateBookingMutation()

  const nights = nightsBetween(checkIn, checkOut)
  const stayValid = isValidStay(checkIn, checkOut)
  const conflict = stayConflicts(checkIn, checkOut, bookedDates)
  const availabilityLabel = conflict
    ? 'Booked for selected dates'
    : stayValid
      ? 'Available'
      : 'Select dates'
  const roomTotal = room.pricePerNight * nights
  const breakfastTotal = extras.breakfast ? 25 * nights : 0
  const transferTotal = extras.airportTransfer ? 50 : 0
  const spaTotal = extras.spaAccess ? 40 * nights : 0
  const subtotal = roomTotal + breakfastTotal + transferTotal + spaTotal
  const promoCode = getPromoCode(promoInput)
  const discountAmount = calculatePromoDiscount(promoInput, subtotal)
  const total = Math.round((subtotal - discountAmount) * 100) / 100
  const guestsValid = Number.isInteger(guests) && guests >= 1 && guests <= room.capacity
  const paymentStatus: PaymentStatus = paymentMethod === 'card' ? 'paid' : 'unpaid'
  const cardValid =
    isCardNumberComplete(cardNumber) &&
    cardholderName.trim().length >= 3 &&
    isExpiryComplete(expiry) &&
    isCvvComplete(cvv)
  const cardBrand = detectCardBrand(cardNumber)
  const canSubmit =
    !isLoading &&
    stayValid &&
    !conflict &&
    guestsValid &&
    (paymentMethod !== 'card' || cardValid)

  const fillTestCard = () => {
    setPaymentMethod('card')
    setCardNumber(formatCardNumber('4242424242424242'))
    setCardholderName('A GUEST')
    setExpiry(formatExpiry('1229'))
    setCvv('424')
    setCardFieldFocus('front')
  }

  const toggleExtra = (key: keyof BookingExtras) => {
    setExtras((current) => ({ ...current, [key]: !current[key] }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!stayValid) {
      toast.error('Please select a check-out date after your check-in date.')
      return
    }

    if (conflict) {
      toast.error('This suite is booked for the selected dates. Please choose other dates.')
      return
    }

    if (!guestsValid) {
      toast.error(`This room accommodates between 1 and ${room.capacity} guests.`)
      return
    }

    if (paymentMethod === 'card' && !cardValid) {
      toast.error('Please complete the card details or use the test card helper.')
      setCardFieldFocus('front')
      return
    }

    if (!token) {
      toast.error('Please sign in to complete your reservation.')
      navigate('/login', {
        state: { from: `${location.pathname}${location.search}` },
      })
      return
    }

    try {
      const booking = await createBooking({
        room: room._id,
        checkIn,
        checkOut,
        guests,
        extras,
        specialRequests: specialRequests.trim() || undefined,
        paymentMethod,
        paymentStatus,
        cardLast4:
          paymentMethod === 'card'
            ? cardNumber.replace(/\D/g, '').slice(-4)
            : undefined,
        discountAmount,
        promoCode: promoCode ?? undefined,
      }).unwrap()

      toast.success(
        paymentMethod === 'card'
          ? 'Payment confirmed. Your instant voucher is ready.'
          : 'Reservation requested. We look forward to welcoming you.'
      )
      setSpecialRequests('')
      openBookingVoucher({ booking, guestName: user?.name })
      onBooked?.(booking)
    } catch (error) {
      if (getApiErrorStatus(error) === 401) {
        toast.error('Your session has expired. Please sign in again.')
        navigate('/login', {
          state: { from: `${location.pathname}${location.search}` },
        })
        return
      }

      toast.error(
        getApiErrorMessage(
          error,
          'We could not complete your reservation. Please try again.'
        )
      )
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {showDateFields ? (
        <div className="space-y-3">
          <DateRangePicker
            checkIn={checkIn}
            checkOut={checkOut}
            bookedRanges={bookedDates}
            onCheckInChange={onCheckInChange}
            onCheckOutChange={onCheckOutChange}
            idPrefix="booking"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={conflict ? 'destructive' : stayValid ? 'success' : 'outline'}>
              {availabilityLabel}
            </Badge>
            {nights > 0 ? (
              <span className="text-xs text-muted-foreground">
                {nights} {nights === 1 ? 'night' : 'nights'} selected
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white p-3 text-sm">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              Selected stay
            </p>
            <p className="mt-1 font-semibold text-navy">
              {formatDate(checkIn)} — {formatDate(checkOut)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={conflict ? 'destructive' : 'success'}>{availabilityLabel}</Badge>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
              {nights} {nights === 1 ? 'night' : 'nights'}
            </span>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="booking-guests" className="flex items-center gap-2">
          <Users className="h-4 w-4 text-accent" />
          Guests
        </Label>
        <Input
          id="booking-guests"
          type="number"
          min={1}
          max={room.capacity}
          value={guests}
          onChange={(event) => onGuestsChange(Number(event.target.value))}
        />
        {!guestsValid ? (
          <p className="text-xs font-medium text-rose-600">
            This suite accommodates up to {room.capacity} guests.
          </p>
        ) : null}
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-navy">Enhance your stay</p>
        <div className="space-y-2">
          {extraOptions.map((option) => {
            const Icon = option.icon
            const active = extras[option.key]

            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleExtra(option.key)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all',
                  active
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-border bg-white hover:border-accent/50'
                )}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                    active ? 'bg-emerald-600 text-white' : 'bg-secondary text-navy'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-navy">
                    {option.label}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {option.description}
                  </span>
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {option.price}
                </span>
                <span
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-border'
                  )}
                >
                  {active ? <Check className="h-3 w-3" /> : null}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-navy">Payment preference</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={paymentMethod === 'card'}
            onClick={() => setPaymentMethod('card')}
            className={cn(
              'flex items-center gap-3 rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              paymentMethod === 'card'
                ? 'border-accent bg-champagne/10'
                : 'border-border bg-white hover:border-accent/50'
            )}
          >
            <span
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                paymentMethod === 'card'
                  ? 'bg-accent text-navy'
                  : 'bg-secondary text-navy'
              )}
            >
              <CreditCard className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-navy">
                Pay Now with Card
              </span>
              <span className="block text-[11px] text-muted-foreground">
                (Instant Confirmation)
              </span>
            </span>
          </button>

          <button
            type="button"
            aria-pressed={paymentMethod === 'pay_at_hotel'}
            onClick={() => setPaymentMethod('pay_at_hotel')}
            className={cn(
              'flex items-center gap-3 rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              paymentMethod === 'pay_at_hotel'
                ? 'border-accent bg-champagne/10'
                : 'border-border bg-white hover:border-accent/50'
            )}
          >
            <span
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                paymentMethod === 'pay_at_hotel'
                  ? 'bg-accent text-navy'
                  : 'bg-secondary text-navy'
              )}
            >
              <Building2 className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-navy">
                Reserve Now, Pay at Hotel
              </span>
              <span className="block text-[11px] text-muted-foreground">
                No card required
              </span>
            </span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white p-4">
        <Label htmlFor="promo-code" className="flex items-center gap-2 text-sm font-semibold text-navy">
          <Tag className="h-4 w-4 text-accent" />
          Promo code
        </Label>
        <div className="mt-2 flex gap-2">
          <Input
            id="promo-code"
            value={promoInput}
            onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
            onBlur={() => setPromoInput(normalizePromoCode(promoInput))}
            placeholder="CASPIAN15"
            maxLength={32}
            autoComplete="off"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setPromoInput(normalizePromoCode(promoInput))}
          >
            Apply
          </Button>
        </div>

        {promoCode && discountAmount > 0 ? (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {promoCode} applied — you save {formatCurrencyDetailed(discountAmount)}
          </p>
        ) : promoInput.trim() ? (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
            <AlertCircle className="h-3.5 w-3.5" />
            This promo code is not recognised.
          </p>
        ) : (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Try CASPIAN15, BAKU2026, or WELCOME50.
          </p>
        )}
      </div>

      {paymentMethod === 'card' ? (
        <div className="rounded-2xl border border-champagne/30 bg-navy/5 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-navy">Secure card details</p>
              <p className="text-[11px] text-muted-foreground">
                Live preview · only the last four digits are stored.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={fillTestCard}
              aria-label="Fill demo test card details"
            >
              <WandSparkles className="mr-1.5 h-3.5 w-3.5" />
              Fill Test Card
            </Button>
          </div>

          <CreditCardPreview
            cardNumber={cardNumber}
            cardholderName={cardholderName}
            expiry={expiry}
            cvv={cvv}
            flipped={cardFieldFocus === 'cvv'}
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="booking-card-number">Card number</Label>
              <Input
                id="booking-card-number"
                value={cardNumber}
                onChange={(event) => setCardNumber(formatCardNumber(event.target.value))}
                onFocus={() => setCardFieldFocus('front')}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                autoComplete="cc-number"
                maxLength={19}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="booking-card-name">Cardholder name</Label>
              <Input
                id="booking-card-name"
                value={cardholderName}
                onChange={(event) => setCardholderName(event.target.value)}
                onFocus={() => setCardFieldFocus('front')}
                placeholder="A GUEST"
                autoComplete="cc-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="booking-card-expiry">Expiry</Label>
              <Input
                id="booking-card-expiry"
                type="month"
                min={new Date().toISOString().slice(0, 7)}
                value={expiry.length === 5 ? `20${expiry.slice(3, 5)}-${expiry.slice(0, 2)}` : ''}
                onChange={(event) => {
                  const [y, m] = event.target.value.split('-')
                  if (y && m) setExpiry(`${m}/${y.slice(-2)}`)
                }}
                onClick={(e) => {
                  try {
                    ;(e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.()
                  } catch {
                    // ignore
                  }
                }}
                onFocus={() => setCardFieldFocus('front')}
                autoComplete="cc-exp"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="booking-card-cvv">CVV</Label>
              <Input
                id="booking-card-cvv"
                value={cvv}
                onChange={(event) => setCvv(formatCvv(event.target.value))}
                onFocus={() => setCardFieldFocus('cvv')}
                placeholder="•••"
                inputMode="numeric"
                autoComplete="cc-csc"
                maxLength={4}
              />
            </div>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            {cardBrand === 'unknown'
              ? 'Card brand detected as you type'
              : `${cardBrand === 'visa' ? 'VISA' : 'Mastercard'} detected`}
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="special-requests">Special requests</Label>
        <Textarea
          id="special-requests"
          value={specialRequests}
          onChange={(event) => setSpecialRequests(event.target.value)}
          placeholder="Anniversary setup, late arrival, dietary notes…"
          maxLength={1000}
        />
      </div>

      <div className="rounded-xl bg-ivory p-4">
        <div className="space-y-2 text-sm">
          <motion.div
            layout
            className="flex items-center justify-between gap-3"
          >
            <span className="text-muted-foreground">
              {formatCurrency(room.pricePerNight)} × {nights}{' '}
              {nights === 1 ? 'night' : 'nights'}
            </span>
            <span className="font-semibold">{formatCurrency(roomTotal)}</span>
          </motion.div>
          <AnimatePresence initial={false}>
            {extras.breakfast ? (
              <motion.div
                key="breakfast"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-muted-foreground">
                  Breakfast × {nights} {nights === 1 ? 'night' : 'nights'}
                </span>
                <span className="font-semibold">
                  {formatCurrency(breakfastTotal)}
                </span>
              </motion.div>
            ) : null}
            {extras.airportTransfer ? (
              <motion.div
                key="transfer"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-muted-foreground">Airport transfer</span>
                <span className="font-semibold">
                  {formatCurrency(transferTotal)}
                </span>
              </motion.div>
            ) : null}
            {extras.spaAccess ? (
              <motion.div
                key="spa"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-muted-foreground">
                  Spa access × {nights} {nights === 1 ? 'night' : 'nights'}
                </span>
                <span className="font-semibold">{formatCurrency(spaTotal)}</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
          {discountAmount > 0 && promoCode ? (
            <div className="flex items-center justify-between gap-3 text-emerald-700">
              <span>Promo discount ({promoCode})</span>
              <span className="font-semibold">
                −{formatCurrencyDetailed(discountAmount)}
              </span>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-3 text-emerald-700">
            <span>Taxes &amp; city fees</span>
            <span className="font-semibold">Included ($0 extra)</span>
          </div>
        </div>
        <div className="my-3 border-t border-border" />
        <div className="flex items-end justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Total
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={total}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="font-serif text-2xl font-semibold text-navy"
              aria-live="polite"
            >
              {formatCurrencyDetailed(total)}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <details className="group rounded-xl border border-border bg-white p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-accent" />
            Stay &amp; cancellation policies
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-3 space-y-2 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
          <p>
            <span className="font-semibold text-navy">
              Check-in 14:00 / Check-out 12:00.
            </span>{' '}
            Late checkout is subject to availability.
          </p>
          <p>
            <span className="font-semibold text-navy">
              Free cancellation up to 48 hours before arrival.
            </span>{' '}
            Within 48 hours, the first night is chargeable.
          </p>
          <p>
            No prepayment is required. Settle at the property after confirmation.
            No hidden resort or service fees.
          </p>
          <p>
            Children under 6 stay free in existing bedding. Service animals are
            welcome, and accessible rooms are available on request.
          </p>
        </div>
      </details>

      <Button
        type="submit"
        variant="gold"
        size="lg"
        className="w-full"
        disabled={!canSubmit}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Reserving…
          </>
        ) : (
          <>
            <CalendarCheck className="mr-2 h-4 w-4" />
            Confirm Reservation
          </>
        )}
      </Button>
      <p className="text-center text-[11px] leading-5 text-muted-foreground">
        {paymentMethod === 'card'
          ? 'Instant confirmation. Only the last four digits are stored for your voucher.'
          : 'No payment is taken today. Your reservation is reviewed by our concierge and confirmed shortly.'}
      </p>
    </form>
  )
}
