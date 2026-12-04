import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CurrencyCode } from '@/lib/currency'

const STORAGE_KEY = 'caspian-horizon-currency'

function loadCurrency(): CurrencyCode {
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

const initialState: CurrencyCode = loadCurrency()

const currencySlice = createSlice({
  name: 'currency',
  initialState,
  reducers: {
    setCurrency(_state, action: PayloadAction<CurrencyCode>) {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, action.payload)
      }

      return action.payload
    },
  },
})

export const { setCurrency } = currencySlice.actions
export const selectCurrency = (state: { currency: CurrencyCode }) => state.currency
export default currencySlice.reducer
