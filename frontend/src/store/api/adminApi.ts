import type { AdminStats, User, UserRole } from '@/types'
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
    updateUserRole: builder.mutation<User, { id: string; role: UserRole }>({
      query: ({ id, role }) => ({
        url: `/admin/users/${id}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['Users'],
    }),
  }),
})

export const {
  useGetAdminStatsQuery,
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
} = adminApi
