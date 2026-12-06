import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const apiBaseUrl =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000/api'

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: apiBaseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth: { token: string | null } }).auth.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      headers.set('accept', 'application/json')
      return headers
    },
  }),
  tagTypes: ['Rooms', 'Bookings', 'Users', 'Stats', 'Messages'],
  endpoints: () => ({}),
})
