import type {
  Booking,
  BookingStatus,
  CreateBookingInput,
} from '@/types'
import { baseApi } from './baseApi'

export const bookingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createBooking: builder.mutation<Booking, CreateBookingInput>({
      query: (body) => ({
        url: '/bookings',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Bookings', 'Rooms', 'Stats'],
    }),
    getMyBookings: builder.query<Booking[], void>({
      query: () => '/bookings/my',
      providesTags: ['Bookings'],
    }),
    getAllBookings: builder.query<Booking[], { status?: BookingStatus } | void>({
      query: (args) => ({
        url: '/bookings',
        params: args ? { ...args } : undefined,
      }),
      providesTags: ['Bookings'],
    }),
    cancelBooking: builder.mutation<Booking, string>({
      query: (id) => ({
        url: `/bookings/${id}/cancel`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Bookings', 'Rooms', 'Stats'],
    }),
    updateBookingStatus: builder.mutation<
      Booking,
      { id: string; status: BookingStatus }
    >({
      query: ({ id, status }) => ({
        url: `/bookings/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Bookings', 'Rooms', 'Stats'],
    }),
  }),
})

export const {
  useCreateBookingMutation,
  useGetMyBookingsQuery,
  useGetAllBookingsQuery,
  useCancelBookingMutation,
  useUpdateBookingStatusMutation,
} = bookingsApi
