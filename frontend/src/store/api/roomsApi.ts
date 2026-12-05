import type {
  AvailabilityArgs,
  BookedDateRange,
  CreateRoomInput,
  Room,
  RoomDetails,
  RoomFilters,
  RoomWithAvailability,
} from '@/types'
import { baseApi } from './baseApi'

export const roomsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRooms: builder.query<Room[], RoomFilters | void>({
      query: (filters) => ({
        url: '/rooms',
        params: filters ? { ...filters } : undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: 'Rooms' as const, id: _id })),
              { type: 'Rooms' as const, id: 'LIST' },
            ]
          : [{ type: 'Rooms' as const, id: 'LIST' }],
    }),
    getAdminRooms: builder.query<Room[], void>({
      query: () => '/admin/rooms',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: 'Rooms' as const, id: _id })),
              { type: 'Rooms' as const, id: 'ADMIN_LIST' },
            ]
          : [{ type: 'Rooms' as const, id: 'ADMIN_LIST' }],
    }),
    getRoom: builder.query<RoomDetails, string>({
      query: (id) => `/rooms/${id}`,
      providesTags: (_result, _error, id) => [
        { type: 'Rooms', id },
        { type: 'Rooms', id: 'LIST' },
      ],
    }),
    getRoomAvailability: builder.query<RoomWithAvailability[], AvailabilityArgs>({
      query: (args) => ({
        url: '/rooms/availability',
        params: args,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: 'Rooms' as const, id: _id })),
              { type: 'Rooms' as const, id: 'AVAILABILITY' },
            ]
          : [{ type: 'Rooms' as const, id: 'AVAILABILITY' }],
    }),
    getBookedDates: builder.query<BookedDateRange[], string>({
      query: (id) => `/rooms/${id}/booked-dates`,
      providesTags: (_result, _error, id) => [{ type: 'Rooms', id }],
    }),
    createRoom: builder.mutation<Room, CreateRoomInput>({
      query: (body) => ({
        url: '/rooms',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Rooms', 'Stats'],
    }),
    updateRoom: builder.mutation<Room, { id: string; data: Partial<CreateRoomInput> }>({
      query: ({ id, data }) => ({
        url: `/rooms/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Rooms', 'Stats'],
    }),
    deleteRoom: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/rooms/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Rooms', 'Stats'],
    }),
  }),
})

export const {
  useGetRoomsQuery,
  useGetAdminRoomsQuery,
  useGetRoomQuery,
  useGetRoomAvailabilityQuery,
  useGetBookedDatesQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
} = roomsApi
