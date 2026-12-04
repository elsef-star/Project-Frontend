import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { User } from '@/types'

const STORAGE_KEY = 'caspian-horizon-auth'

export interface AuthState {
  user: User | null
  token: string | null
}

interface PersistedAuth {
  user: User
  token: string
}

function loadStoredAuth(): AuthState {
  if (typeof window === 'undefined') {
    return { user: null, token: null }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return { user: null, token: null }
    }

    const parsed = JSON.parse(raw) as Partial<PersistedAuth>

    if (parsed.user && parsed.token) {
      return { user: parsed.user, token: parsed.token }
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY)
  }

  return { user: null, token: null }
}

const initialState: AuthState = loadStoredAuth()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<PersistedAuth>) => {
      state.user = action.payload.user
      state.token = action.payload.token
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(action.payload))
    },
    updateUser: (state, action: PayloadAction<User>) => {
      if (!state.token) {
        return
      }

      state.user = action.payload
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user: action.payload, token: state.token })
      )
    },
    logout: (state) => {
      state.user = null
      state.token = null
      window.localStorage.removeItem(STORAGE_KEY)
    },
  },
})

export const { setCredentials, updateUser, logout } = authSlice.actions
export default authSlice.reducer
