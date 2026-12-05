import { Router } from 'express';
import { adminOnly, protect } from '../middleware/auth';
import {
  Booking,
  BookingStatus,
  IBooking,
  IBookingExtras,
  PaymentMethod,
  PaymentStatus,
} from '../models/Booking';
import { Room } from '../models/Room';
import { asyncHandler } from '../utils/asyncHandler';
import {
  BookingConflictError,
  createBookingAtomically,
} from '../utils/bookingLock';
import { calculateBookingTotal, calculatePromoDiscount } from '../utils/pricing';
import {
  calculateNights,
  isValidObjectId,
  parseDate,
  parseNumber,
  roundCurrency,
  toTrimmedString,
} from '../utils/validation';

const router = Router();

const BOOKING_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'cancelled'];

function parseExtras(value: unknown): IBookingExtras {
  const source =
    typeof value === 'object' && value !== null
      ? (value as Record<string, unknown>)
      : {};

  return {
    breakfast: source.breakfast === true,
    airportTransfer: source.airportTransfer === true,
    spaAccess: source.spaAccess === true,
  };
}

function parsePaymentMethod(value: unknown): PaymentMethod {
  if (value === 'card') {
    return 'card';
  }

  return 'pay_at_hotel';
}

function parsePaymentStatus(value: unknown): PaymentStatus | null {
  if (value === 'paid' || value === 'unpaid') {
    return value;
  }

  return null;
}

router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Not authorized.' });
      return;
    }

    const roomId =
      typeof req.body?.room === 'string'
        ? req.body.room
        : toTrimmedString(req.body?.roomId);
    const checkIn = parseDate(req.body?.checkIn);
    const checkOut = parseDate(req.body?.checkOut);
    const guests = parseNumber(req.body?.guests);

    if (!roomId || !checkIn || !checkOut || guests === null) {
      res.status(400).json({
        message: 'room, checkIn, checkOut and guests are required.',
      });
      return;
    }

    if (!isValidObjectId(roomId)) {
      res.status(400).json({ message: 'Invalid room identifier.' });
      return;
    }

    if (checkOut.getTime() <= checkIn.getTime()) {
      res.status(400).json({ message: 'checkOut must be after checkIn.' });
      return;
    }

    if (!Number.isInteger(guests) || guests < 1) {
      res.status(400).json({ message: 'guests must be a positive integer.' });
      return;
    }

    const room = await Room.findById(roomId);

    if (!room || !room.isActive) {
      res.status(404).json({ message: 'Room not found or is not available for booking.' });
      return;
    }

    if (guests > room.capacity) {
      res.status(400).json({
        message: `This room accommodates a maximum of ${room.capacity} guests.`,
      });
      return;
    }

    const overlappingBooking = await Booking.exists({
      room: room._id,
      status: { $ne: 'cancelled' },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    });

    if (overlappingBooking) {
      res.status(409).json({
        message: 'This room is already booked for the selected dates.',
      });
      return;
    }

    const specialRequests = toTrimmedString(req.body?.specialRequests);

    if (specialRequests.length > 1000) {
      res.status(400).json({ message: 'specialRequests cannot exceed 1000 characters.' });
      return;
    }

    const paymentMethodInput = req.body?.paymentMethod;

    if (
      paymentMethodInput !== undefined &&
      paymentMethodInput !== 'card' &&
      paymentMethodInput !== 'pay_at_hotel'
    ) {
      res.status(400).json({
        message: 'paymentMethod must be either "card" or "pay_at_hotel".',
      });
      return;
    }

    const paymentMethod = parsePaymentMethod(paymentMethodInput);
    const expectedPaymentStatus: PaymentStatus =
      paymentMethod === 'card' ? 'paid' : 'unpaid';
    const requestedPaymentStatus =
      req.body?.paymentStatus === undefined
        ? null
        : parsePaymentStatus(req.body?.paymentStatus);

    if (
      req.body?.paymentStatus !== undefined &&
      (requestedPaymentStatus === null ||
        requestedPaymentStatus !== expectedPaymentStatus)
    ) {
      res.status(400).json({
        message: `paymentStatus must be "${expectedPaymentStatus}" for ${paymentMethod}.`,
      });
      return;
    }

    let cardLast4: string | undefined;

    if (paymentMethod === 'card') {
      cardLast4 = toTrimmedString(req.body?.cardLast4);

      if (!/^\d{4}$/.test(cardLast4)) {
        res.status(400).json({
          message: 'A valid 4-digit cardLast4 is required for card payments.',
        });
        return;
      }
    }

    const extras = parseExtras(req.body?.extras);
    const nights = calculateNights(checkIn, checkOut);
    const subtotal = calculateBookingTotal(room.pricePerNight, nights, extras);
    const promoCode = toTrimmedString(req.body?.promoCode).toUpperCase();
    const requestedDiscount = parseNumber(req.body?.discountAmount) ?? 0;

    if (requestedDiscount < 0) {
      res.status(400).json({ message: 'discountAmount cannot be negative.' });
      return;
    }

    let discountAmount = requestedDiscount;

    if (promoCode) {
      const promoDiscount = calculatePromoDiscount(promoCode, subtotal);

      if (promoDiscount === null) {
        res.status(400).json({ message: 'This promo code is not valid.' });
        return;
      }

      if (Math.abs(requestedDiscount - promoDiscount) > 0.01) {
        res.status(400).json({
          message: 'discountAmount does not match the applied promo code.',
        });
        return;
      }

      discountAmount = promoDiscount;
    } else if (discountAmount > 0) {
      res.status(400).json({
        message: 'A valid promoCode is required to apply a discount.',
      });
      return;
    }

    if (discountAmount > subtotal) {
      res.status(400).json({ message: 'Discount cannot exceed the stay total.' });
      return;
    }

    const totalPrice = roundCurrency(subtotal - discountAmount);
    const status: BookingStatus = paymentMethod === 'card' ? 'confirmed' : 'pending';

    let booking: IBooking;

    try {
      booking = await createBookingAtomically({
        user: userId,
        room: room._id,
        checkIn,
        checkOut,
        guests,
        extras,
        totalPrice,
        discountAmount,
        promoCode: promoCode || undefined,
        paymentMethod,
        paymentStatus: expectedPaymentStatus,
        cardLast4,
        status,
        specialRequests: specialRequests || undefined,
      });
    } catch (error) {
      if (error instanceof BookingConflictError) {
        res.status(409).json({ message: error.message });
        return;
      }

      throw error;
    }

    await booking.populate('room', 'roomNumber title type pricePerNight images floor');

    res.status(201).json(booking);
  })
);

router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Not authorized.' });
      return;
    }

    const bookings = await Booking.find({ user: userId })
      .populate('room', 'roomNumber title type pricePerNight images floor capacity sizeSqm')
      .sort({ createdAt: -1 });

    res.json(bookings);
  })
);

router.patch(
  '/:id/cancel',
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Not authorized.' });
      return;
    }

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid booking identifier.' });
      return;
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      res.status(404).json({ message: 'Booking not found.' });
      return;
    }

    if (booking.user.toString() !== userId && req.user?.role !== 'admin') {
      res.status(403).json({ message: 'You can only cancel your own bookings.' });
      return;
    }

    if (booking.status === 'cancelled') {
      res.status(400).json({ message: 'This booking is already cancelled.' });
      return;
    }

    booking.status = 'cancelled';
    await booking.save();
    await booking.populate('room', 'roomNumber title type pricePerNight images floor');

    res.json(booking);
  })
);

router.get(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = {};

    if (req.query.status !== undefined) {
      if (
        typeof req.query.status !== 'string' ||
        !BOOKING_STATUSES.includes(req.query.status as BookingStatus)
      ) {
        res.status(400).json({ message: 'Invalid booking status filter.' });
        return;
      }

      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'name email')
      .populate('room', 'roomNumber title type pricePerNight images floor')
      .sort({ createdAt: -1 });

    res.json(bookings);
  })
);

router.patch(
  '/:id/status',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const status = req.body?.status;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid booking identifier.' });
      return;
    }

    if (
      typeof status !== 'string' ||
      !BOOKING_STATUSES.includes(status as BookingStatus)
    ) {
      res.status(400).json({
        message: 'status must be one of: pending, confirmed, cancelled.',
      });
      return;
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      res.status(404).json({ message: 'Booking not found.' });
      return;
    }

    booking.status = status as BookingStatus;
    await booking.save();
    await booking.populate('user', 'name email');
    await booking.populate('room', 'roomNumber title type pricePerNight images floor');

    res.json(booking);
  })
);

export default router;
