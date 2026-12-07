import {
  createApi,
  fetchBaseQuery,
  retry,
  type RetryOptions,
} from '@reduxjs/toolkit/query/react'

const configuredUrl =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000'
const apiBaseUrl = /\/api$/i.test(configuredUrl)
  ? configuredUrl
  : `${configuredUrl}/api`

const baseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as { auth: { token: string | null } }).auth.token

    if (token) {
      headers.set('authorization', `Bearer ${token}`)
    }

    headers.set('accept', 'application/json')
    return headers
  },
})

const retryOptions: RetryOptions = {
  retryCondition: (error, _args, { attempt }) => {
    if (attempt > 1 || typeof error !== 'object' || error === null) {
      return false
    }

    if (!('status' in error)) {
      return false
    }

    const status = (error as { status?: unknown }).status

    if (status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR') {
      return true
    }

    return typeof status === 'number' && status >= 500
  },
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: retry(baseQuery, retryOptions),
  tagTypes: ['Rooms', 'Bookings', 'Users', 'Stats', 'Messages', 'Support', 'Profile'],
  endpoints: () => ({}),
})
