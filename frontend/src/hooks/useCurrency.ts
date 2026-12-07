import { useCallback } from 'react'
import {
  formatCurrency as formatCurrencyBase,
  formatCurrencyDetailed as formatCurrencyDetailedBase,
  type CurrencyCode,
} from '@/lib/currency'
import { useAppSelector } from '@/store/hooks'
import { selectCurrency } from '@/store/slices/currencySlice'

export function useCurrency() {
  const currency = useAppSelector(selectCurrency)

  const formatCurrency = useCallback(
    (value: number, code: CurrencyCode = currency) => formatCurrencyBase(value, code),
    [currency]
  )

  const formatCurrencyDetailed = useCallback(
    (value: number, code: CurrencyCode = currency) =>
      formatCurrencyDetailedBase(value, code),
    [currency]
  )

  return { currency, formatCurrency, formatCurrencyDetailed }
}
