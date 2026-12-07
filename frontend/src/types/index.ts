export type UserRole = 'user' | 'admin'

export type RoomType = 'Standard' | 'Deluxe' | 'Suite' | 'Penthouse'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'
export type PaymentMethod = 'card' | 'pay_at_hotel'
export type PaymentStatus = 'paid' | 'unpaid'

export type BedType = 'Any' | 'King' | 'Twin' | 'Suite'
export type FloorPreference =
  | 'Any'
  | '1st'
  | '2nd'
  | '3rd'
  | 'High Floor'
  | 'Sea View'
  | 'Quiet Wing'

export interface UserPreferences {
  bedType: BedType
  floorPreference: FloorPreference
  pillowType: 'Memory Foam' | 'Feather' | 'Hypoallergenic'
  dietaryNotes: string
  emailNotifications: boolean
}

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  isBlocked?: boolean
  avatar?: string
  phone?: string
  nationality?: string
  preferences?: UserPreferences
  createdAt: string
}

export interface Room {
  _id: string
  roomNumber: string
  floor: number
  title: string
  type: RoomType
  pricePerNight: number
  capacity: number
  sizeSqm: number
  description: string
  amenities: string[]
  images: string[]
  isActive: boolean
  isFeatured?: boolean
  averageRating?: number
  reviewCount?: number
  offerTitle?: string
  offerDescription?: string
  offerPrice?: number
}

export interface RoomWithAvailability extends Room {
  isAvailable: boolean
}

export interface BookedDateRange {
  checkIn: string
  checkOut: string
  status: BookingStatus
}

export interface RoomDetails extends Room {
  bookedDateRanges: BookedDateRange[]
}

export interface BookingExtras {
  breakfast: boolean
  airportTransfer: boolean
  spaAccess: boolean
}

export interface Booking {
  _id: string
  user: User | string
  room: Room | string
  checkIn: string
  checkOut: string
  guests: number
  extras: BookingExtras
  totalPrice: number
  discountAmount?: number
  promoCode?: string
  paymentMethod?: PaymentMethod
  paymentStatus?: PaymentStatus
  cardLast4?: string
  status: BookingStatus
  specialRequests?: string
  createdAt: string
}

export interface Review {
  id: string
  rating: number
  comment: string
  createdAt: string
  user: Pick<User, 'name'> | string
  room: Pick<Room, '_id' | 'roomNumber' | 'title' | 'type'> | string
  booking: string
}

export interface CreateReviewInput {
  booking: string
  rating: number
  comment: string
}

export type SupportStatus = 'open' | 'replied' | 'closed'
export type SupportSenderRole = 'customer' | 'admin'

export interface SupportChatMessage {
  senderRole: SupportSenderRole
  senderName: string
  text: string
  createdAt: string
}

export interface SupportThread {
  id: string
  user?: string
  userName: string
  userEmail: string
  subject: string
  status: SupportStatus
  adminUnread: boolean
  messages: SupportChatMessage[]
  lastMessageAt: string
  createdAt: string
  updatedAt: string
}

export interface SupportThreadsResponse {
  threads: SupportThread[]
  openCount: number
  unreadCount: number
}

export interface CreateSupportThreadInput {
  subject: string
  message: string
  threadId?: string
}

export interface SendSupportMessageInput {
  message: string
}

export interface ReplySupportThreadInput {
  id: string
  message: string
}

// Legacy contact types kept for compatibility
export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  isRead: boolean
  createdAt: string
}

export interface ContactMessagesResponse {
  messages: ContactMessage[]
  unreadCount: number
}

export interface CreateContactMessageInput {
  name: string
  email: string
  subject?: string
  message: string
}

export interface UserBookingHistory {
  bookings: Booking[]
  bookingCount: number
  totalSpend: number
}

export interface AuthResponse {
  token: string
  user: User
}

export interface RevenueByRoomType {
  type: RoomType
  revenue: number
  bookings: number
}

export interface BookingStatusBreakdown {
  status: BookingStatus
  count: number
}

export interface AdminStats {
  totalRevenue: number
  totalBookings: number
  activeRooms: number
  occupancyRate: number
  totalUsers: number
  pendingBookings: number
  recentBookings: Booking[]
  revenueByType: RevenueByRoomType[]
  statusBreakdown: BookingStatusBreakdown[]
}

export interface RoomFilters {
  type?: RoomType
  floor?: number
  minPrice?: number
  maxPrice?: number
  capacity?: number
}

export interface CreateRoomInput {
  roomNumber: string
  floor: number
  title: string
  type: RoomType
  pricePerNight: number
  capacity: number
  sizeSqm: number
  description: string
  amenities: string[]
  images: string[]
  isActive?: boolean
  isFeatured?: boolean
  offerTitle?: string
  offerDescription?: string
  offerPrice?: number | null
}

export interface CreateBookingInput {
  room: string
  checkIn: string
  checkOut: string
  guests: number
  extras: BookingExtras
  specialRequests?: string
  paymentMethod?: PaymentMethod
  paymentStatus?: PaymentStatus
  cardLast4?: string
  discountAmount?: number
  promoCode?: string
}

export interface UpdateProfileInput {
  name?: string
  phone?: string
  nationality?: string
  avatar?: string
  preferences?: Partial<UserPreferences>
  currentPassword?: string
  newPassword?: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface AvailabilityArgs {
  checkIn: string
  checkOut: string
}
