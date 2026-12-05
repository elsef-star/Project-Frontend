import type { AdminStats, User } from '@/types'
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
  }),
})

export const { useGetAdminStatsQuery, useGetAllUsersQuery } = adminApi
