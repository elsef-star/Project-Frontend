import type {
  ContactMessage,
  ContactMessagesResponse,
  CreateContactMessageInput,
} from '@/types'
import { baseApi } from './baseApi'

export const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    submitContactMessage: builder.mutation<ContactMessage, CreateContactMessageInput>({
      query: (body) => ({ url: '/contact', method: 'POST', body }),
    }),
    getAdminMessages: builder.query<ContactMessagesResponse, void>({
      query: () => '/admin/messages',
      providesTags: ['Messages'],
    }),
    markMessageRead: builder.mutation<ContactMessage, { id: string; isRead?: boolean }>({
      query: ({ id, isRead }) => ({
        url: `/admin/messages/${id}/read`,
        method: 'PATCH',
        body: isRead === undefined ? {} : { isRead },
      }),
      invalidatesTags: ['Messages'],
    }),
    deleteMessage: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/admin/messages/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Messages'],
    }),
  }),
})

export const {
  useSubmitContactMessageMutation,
  useGetAdminMessagesQuery,
  useMarkMessageReadMutation,
  useDeleteMessageMutation,
} = contactApi
