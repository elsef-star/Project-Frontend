import type { IBookingExtras } from '../models/Booking';
import { roundCurrency } from './validation';

export const EXTRA_PRICES = {
  breakfastPerNight: 25,
  airportTransferFlat: 50,
  spaAccessPerNight: 40,
} as const;

export const PROMO_CODES = {
  CASPIAN15: { kind: 'percent', value: 0.15 } as const,
  BAKU2026: { kind: 'percent', value: 0.1 } as const,
  WELCOME50: { kind: 'flat', value: 50 } as const,
};

export type PromoCode = keyof typeof PROMO_CODES;

export function calculateBookingTotal(
  pricePerNight: number,
  nights: number,
  extras: IBookingExtras
): number {
  let total = pricePerNight * nights;

  if (extras.breakfast) {
    total += EXTRA_PRICES.breakfastPerNight * nights;
  }

  if (extras.airportTransfer) {
    total += EXTRA_PRICES.airportTransferFlat;
  }

  if (extras.spaAccess) {
    total += EXTRA_PRICES.spaAccessPerNight * nights;
  }

  return roundCurrency(total);
}

export function calculatePromoDiscount(
  code: string,
  subtotal: number
): number | null {
  const promo = PROMO_CODES[code.toUpperCase() as PromoCode];

  if (!promo || subtotal <= 0) {
    return null;
  }

  const discount =
    promo.kind === 'percent' ? subtotal * promo.value : promo.value;

  return roundCurrency(Math.min(discount, subtotal));
}
