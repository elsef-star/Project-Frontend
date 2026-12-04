import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

const STORAGE_KEY = 'caspian-horizon-wishlist'

export interface WishlistState {
  ids: string[]
}

function loadStoredWishlist(): WishlistState {
  if (typeof window === 'undefined') {
    return { ids: [] }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return { ids: [] }
    }

    const parsed = JSON.parse(raw) as unknown

    if (Array.isArray(parsed)) {
      return {
        ids: parsed.filter((item): item is string => typeof item === 'string'),
      }
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY)
  }

  return { ids: [] }
}

function persistWishlist(ids: string[]): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

const initialState: WishlistState = loadStoredWishlist()

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleRoom(state, action: PayloadAction<string>) {
      const id = action.payload
      const nextIds = state.ids.includes(id)
        ? state.ids.filter((item) => item !== id)
        : [...state.ids, id]
      state.ids = nextIds
      persistWishlist(nextIds)
    },
    removeRoom(state, action: PayloadAction<string>) {
      const nextIds = state.ids.filter((item) => item !== action.payload)
      state.ids = nextIds
      persistWishlist(nextIds)
    },
    clearWishlist(state) {
      state.ids = []
      persistWishlist(state.ids)
    },
  },
})

export const { toggleRoom, removeRoom, clearWishlist } = wishlistSlice.actions

export const selectWishlistIds = (state: { wishlist: WishlistState }) =>
  state.wishlist.ids

export default wishlistSlice.reducer
