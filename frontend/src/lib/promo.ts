export const PROMO_CODES = {
  CASPIAN15: { kind: 'percent', value: 0.15, label: '15% off' },
  BAKU2026: { kind: 'percent', value: 0.1, label: '10% off' },
  WELCOME50: { kind: 'flat', value: 50, label: '$50 off' },
} as const

export type PromoCode = keyof typeof PROMO_CODES

export function normalizePromoCode(value: string): string {
  return value.trim().toUpperCase()
}

export function getPromoCode(value: string): PromoCode | null {
  const code = normalizePromoCode(value)
  return code in PROMO_CODES ? (code as PromoCode) : null
}

export function calculatePromoDiscount(code: string, subtotal: number): number {
  const promo = getPromoCode(code)

  if (!promo || subtotal <= 0) {
    return 0
  }

  const discount =
    PROMO_CODES[promo].kind === 'percent'
      ? subtotal * PROMO_CODES[promo].value
      : PROMO_CODES[promo].value

  return Math.round(Math.min(discount, subtotal) * 100) / 100
}
