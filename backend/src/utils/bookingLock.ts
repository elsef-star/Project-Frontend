import mongoose, { ClientSession, Types } from 'mongoose';
import {
  Booking,
  BookingStatus,
  IBooking,
  IBookingExtras,
  PaymentMethod,
  PaymentStatus,
} from '../models/Booking';

export class BookingConflictError extends Error {
  readonly status = 409;

  constructor(message = 'This room is already booked for the selected dates.') {
    super(message);
    this.name = 'BookingConflictError';
  }
}

export interface BookingData {
  user: Types.ObjectId | string;
  room: Types.ObjectId | string;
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
}

function conflictFilter(data: BookingData) {
  return {
    room: data.room,
    status: { $ne: 'cancelled' },
    checkIn: { $lt: data.checkOut },
    checkOut: { $gt: data.checkIn },
  };
}

function isTransactionUnsupported(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  return (
    error.name === 'IllegalOperationError' ||
    (error as Error & { code?: number }).code === 20 ||
    /transaction numbers are only allowed/i.test(error.message)
  );
}

async function createWithoutTransaction(data: BookingData): Promise<IBooking> {
  const conflict = await Booking.exists(conflictFilter(data));

  if (conflict) {
    throw new BookingConflictError();
  }

  return Booking.create(data);
}

export async function createBookingAtomically(data: BookingData): Promise<IBooking> {
  let session: ClientSession | null = null;

  try {
    session = await mongoose.startSession();
    const activeSession = session;

    const booking = await activeSession.withTransaction(async () => {
      const conflict = await Booking.exists(conflictFilter(data)).session(activeSession);

      if (conflict) {
        throw new BookingConflictError();
      }

      const created = await Booking.create([data], { session: activeSession });
      const first = created[0];

      if (!first) {
        throw new Error('Booking could not be created.');
      }

      return first;
    });

    return booking;
  } catch (error) {
    if (isTransactionUnsupported(error)) {
      return createWithoutTransaction(data);
    }

    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
