import { Document, Schema, Types, model } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
export type PaymentMethod = 'card' | 'pay_at_hotel';
export type PaymentStatus = 'paid' | 'unpaid';

export interface IBookingExtras {
  breakfast: boolean;
  airportTransfer: boolean;
  spaAccess: boolean;
}

export interface IBooking extends Document {
  user: Types.ObjectId;
  room: Types.ObjectId;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  extras: IBookingExtras;
  totalPrice: number;
  discountAmount: number;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  cardLast4?: string;
  status: BookingStatus;
  specialRequests?: string;
  createdAt: Date;
}

const extrasSchema = new Schema<IBookingExtras>(
  {
    breakfast: { type: Boolean, default: false },
    airportTransfer: { type: Boolean, default: false },
    spaAccess: { type: Boolean, default: false },
  },
  { _id: false }
);

const bookingSchema = new Schema<IBooking>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Booking must belong to a user'],
    index: true,
  },
  room: {
    type: Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'Booking must belong to a room'],
    index: true,
  },
  checkIn: {
    type: Date,
    required: [true, 'Check-in date is required'],
    index: true,
  },
  checkOut: {
    type: Date,
    required: [true, 'Check-out date is required'],
    index: true,
  },
  guests: {
    type: Number,
    required: [true, 'Number of guests is required'],
    min: [1, 'At least one guest is required'],
  },
  extras: {
    type: extrasSchema,
    default: () => ({ breakfast: false, airportTransfer: false, spaAccess: false }),
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative'],
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative'],
  },
  promoCode: {
    type: String,
    trim: true,
    uppercase: true,
    maxlength: [32, 'Promo code cannot exceed 32 characters'],
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'pay_at_hotel'],
    default: 'pay_at_hotel',
    index: true,
  },
  paymentStatus: {
    type: String,
    enum: ['paid', 'unpaid'],
    default: 'unpaid',
    index: true,
  },
  cardLast4: {
    type: String,
    trim: true,
    match: [/^\d{4}$/, 'cardLast4 must be exactly 4 digits'],
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending',
    index: true,
  },
  specialRequests: {
    type: String,
    trim: true,
    maxlength: [1000, 'Special requests cannot exceed 1000 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

bookingSchema.index({ room: 1, checkIn: 1, checkOut: 1, status: 1 });

export const Booking = model<IBooking>('Booking', bookingSchema);
