export type CurrencyCode = 'USD' | 'AZN' | 'EUR'

const STORAGE_KEY = 'caspian-horizon-currency'

const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { rate: number; symbol: string; label: string }
> = {
  USD: { rate: 1, symbol: '$', label: 'USD $' },
  AZN: { rate: 1.7, symbol: '₼', label: 'AZN ₼' },
  EUR: { rate: 0.92, symbol: '€', label: 'EUR €' },
}

function loadStoredCurrency(): CurrencyCode {
  if (typeof window === 'undefined') {
    return 'USD'
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === 'USD' || raw === 'AZN' || raw === 'EUR') {
      return raw
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY)
  }

  return 'USD'
}

let activeCurrency: CurrencyCode = loadStoredCurrency()

export function setActiveCurrency(code: CurrencyCode): void {
  activeCurrency = code
}

export function getActiveCurrency(): CurrencyCode {
  return activeCurrency
}

export const CURRENCY_OPTIONS = Object.keys(CURRENCY_CONFIG).map((code) => ({
  code: code as CurrencyCode,
  label: CURRENCY_CONFIG[code as CurrencyCode].label,
}))

function convert(value: number, code: CurrencyCode): number {
  return value * CURRENCY_CONFIG[code].rate
}

export function formatCurrency(
  value: number,
  code: CurrencyCode = activeCurrency
): string {
  const config = CURRENCY_CONFIG[code]
  const formatted = convert(value, code).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

  return `${config.symbol}${formatted}`
}

export function formatCurrencyDetailed(
  value: number,
  code: CurrencyCode = activeCurrency
): string {
  const config = CURRENCY_CONFIG[code]
  const formatted = convert(value, code).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return `${config.symbol}${formatted}`
}
