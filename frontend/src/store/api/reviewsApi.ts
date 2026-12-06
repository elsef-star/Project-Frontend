import type { CreateReviewInput, Review } from '@/types'
import { baseApi } from './baseApi'

function toReviewList(response: unknown): Review[] {
  return Array.isArray(response) ? (response as Review[]) : []
}

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFeaturedReviews: builder.query<Review[], void>({
      query: () => '/reviews',
      transformResponse: toReviewList,
      providesTags: [{ type: 'Rooms', id: 'REVIEWS' }],
    }),
    getMyReviews: builder.query<Review[], void>({
      query: () => '/reviews/my',
      transformResponse: toReviewList,
      providesTags: [{ type: 'Rooms', id: 'MY_REVIEWS' }],
    }),
    getRoomReviews: builder.query<Review[], string>({
      query: (roomId) => `/rooms/${roomId}/reviews`,
      transformResponse: toReviewList,
      providesTags: (_result, _error, roomId) => [
        { type: 'Rooms', id: roomId },
        { type: 'Rooms', id: 'REVIEWS' },
      ],
    }),
    createReview: builder.mutation<Review, CreateReviewInput>({
      query: (body) => ({
        url: '/reviews',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Rooms', { type: 'Rooms', id: 'REVIEWS' }, { type: 'Rooms', id: 'MY_REVIEWS' }],
    }),
  }),
})

export const {
  useGetFeaturedReviewsQuery,
  useGetMyReviewsQuery,
  useGetRoomReviewsQuery,
  useCreateReviewMutation,
} = reviewsApi
