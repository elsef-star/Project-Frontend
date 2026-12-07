import type {
  ContactMessage,
  ContactMessagesResponse,
  CreateContactMessageInput,
  CreateSupportThreadInput,
  ReplySupportThreadInput,
  SupportThread,
  SupportThreadsResponse,
} from '@/types'
import { baseApi } from './baseApi'

export const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Legacy public contact (kept)
    submitContactMessage: builder.mutation<ContactMessage, CreateContactMessageInput>({
      query: (body) => ({ url: '/contact', method: 'POST', body }),
    }),

    // Authenticated customer support chat
    createSupportThread: builder.mutation<SupportThread, CreateSupportThreadInput>({
      query: (body) => ({ url: '/support', method: 'POST', body }),
      invalidatesTags: ['Support'],
    }),
    getMySupportThreads: builder.query<SupportThread[], void>({
      query: () => '/support/my',
      providesTags: ['Support'],
    }),
    sendSupportMessage: builder.mutation<SupportThread, { id: string; message: string }>({
      query: ({ id, message }) => ({
        url: `/support/${id}/messages`,
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: ['Support'],
    }),

    // Admin support inbox
    getAdminSupportThreads: builder.query<SupportThreadsResponse, { status?: string } | void>({
      query: (arg) => {
        const status = arg && 'status' in arg ? arg.status : undefined
        return status ? `/admin/support?status=${encodeURIComponent(status)}` : '/admin/support'
      },
      transformResponse: (response: SupportThreadsResponse | null | undefined) => ({
        threads: Array.isArray(response?.threads) ? response.threads : [],
        openCount: typeof response?.openCount === 'number' ? response.openCount : 0,
        unreadCount:
          typeof response?.unreadCount === 'number' ? response.unreadCount : 0,
      }),
      providesTags: ['Support'],
    }),
    replyToSupportThread: builder.mutation<SupportThread, ReplySupportThreadInput>({
      query: ({ id, message }) => ({
        url: `/admin/support/${id}/reply`,
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: ['Support', 'Messages'],
    }),
    markSupportThreadRead: builder.mutation<SupportThread, { id: string; read: boolean }>({
      query: ({ id, read }) => ({
        url: `/admin/support/${id}/read`,
        method: 'PATCH',
        body: { read },
      }),
      invalidatesTags: ['Support', 'Messages'],
    }),
    closeSupportThread: builder.mutation<SupportThread, { id: string; status?: 'open' | 'replied' | 'closed' }>({
      query: ({ id, status }) => ({
        url: `/admin/support/${id}/close`,
        method: 'PATCH',
        body: status ? { status } : {},
      }),
      invalidatesTags: ['Support', 'Messages'],
    }),

    // Legacy admin message endpoints (kept for compatibility)
    getAdminMessages: builder.query<ContactMessagesResponse, void>({
      query: () => '/admin/messages',
      transformResponse: (response: ContactMessagesResponse | null | undefined) => ({
        messages: Array.isArray(response?.messages) ? response.messages : [],
        unreadCount:
          typeof response?.unreadCount === 'number' ? response.unreadCount : 0,
      }),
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
      invalidatesTags: ['Messages', 'Support'],
    }),
  }),
})

export const {
  useSubmitContactMessageMutation,
  useCreateSupportThreadMutation,
  useGetMySupportThreadsQuery,
  useSendSupportMessageMutation,
  useGetAdminSupportThreadsQuery,
  useReplyToSupportThreadMutation,
  useMarkSupportThreadReadMutation,
  useCloseSupportThreadMutation,
  useGetAdminMessagesQuery,
  useMarkMessageReadMutation,
  useDeleteMessageMutation,
} = contactApi
