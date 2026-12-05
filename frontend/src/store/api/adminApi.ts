import type { AdminStats, User, UserBookingHistory } from '@/types'
import { baseApi } from './baseApi'

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminStats: builder.query<AdminStats, void>({
      query: () => '/admin/stats',
      providesTags: ['Stats'],
    }),
    getAllUsers: builder.query<User[], void>({
      query: () => '/admin/users',
      providesTags: ['Users'],
    }),
    toggleUserBlock: builder.mutation<User, { id: string; isBlocked?: boolean }>({
      query: ({ id, isBlocked }) => ({
        url: `/admin/users/${id}/block`,
        method: 'PATCH',
        body: isBlocked === undefined ? {} : { isBlocked },
      }),
      invalidatesTags: ['Users', 'Stats'],
    }),
    getUserBookings: builder.query<UserBookingHistory, string>({
      query: (id) => `/admin/users/${id}/bookings`,
      providesTags: (_result, _error, id) => [{ type: 'Bookings', id }],
    }),
    deleteUser: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/admin/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Users', 'Stats', 'Bookings'],
    }),
  }),
})

export const {
  useGetAdminStatsQuery,
  useGetAllUsersQuery,
  useToggleUserBlockMutation,
  useGetUserBookingsQuery,
  useDeleteUserMutation,
} = adminApi
