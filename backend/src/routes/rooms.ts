import { Router } from 'express';
import { adminOnly, protect } from '../middleware/auth';
import { Booking } from '../models/Booking';
import { Room, RoomType } from '../models/Room';
import { asyncHandler } from '../utils/asyncHandler';
import {
  isValidObjectId,
  parseDate,
  parseNumber,
  parseStringArray,
  toTrimmedString,
} from '../utils/validation';

const router = Router();

const ROOM_TYPES: RoomType[] = ['Standard', 'Deluxe', 'Suite', 'Penthouse'];

function parseRoomType(value: unknown): RoomType | null {
  if (typeof value !== 'string') {
    return null;
  }

  return ROOM_TYPES.find((roomType) => roomType === value) ?? null;
}

function parseBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') {
    return value;
  }

  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  return null;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = { isActive: true };

    if (req.query.type !== undefined) {
      const type = parseRoomType(req.query.type);

      if (!type) {
        res.status(400).json({ message: 'Invalid room type filter.' });
        return;
      }

      filter.type = type;
    }

    if (req.query.floor !== undefined) {
      const floor = parseNumber(req.query.floor);

      if (floor === null || !Number.isInteger(floor) || floor < 1 || floor > 3) {
        res.status(400).json({ message: 'Floor must be an integer between 1 and 3.' });
        return;
      }

      filter.floor = floor;
    }

    const minPrice =
      req.query.minPrice !== undefined ? parseNumber(req.query.minPrice) : undefined;
    const maxPrice =
      req.query.maxPrice !== undefined ? parseNumber(req.query.maxPrice) : undefined;

    if (minPrice === null || (minPrice !== undefined && minPrice < 0)) {
      res.status(400).json({ message: 'minPrice must be a non-negative number.' });
      return;
    }

    if (maxPrice === null || (maxPrice !== undefined && maxPrice < 0)) {
      res.status(400).json({ message: 'maxPrice must be a non-negative number.' });
      return;
    }

    if (
      typeof minPrice === 'number' &&
      typeof maxPrice === 'number' &&
      minPrice > maxPrice
    ) {
      res.status(400).json({ message: 'minPrice cannot be greater than maxPrice.' });
      return;
    }

    if (typeof minPrice === 'number') {
      filter.pricePerNight = { ...(filter.pricePerNight as object), $gte: minPrice };
    }

    if (typeof maxPrice === 'number') {
      filter.pricePerNight = { ...(filter.pricePerNight as object), $lte: maxPrice };
    }

    if (req.query.capacity !== undefined) {
      const capacity = parseNumber(req.query.capacity);

      if (capacity === null || !Number.isInteger(capacity) || capacity < 1) {
        res.status(400).json({ message: 'capacity must be a positive integer.' });
        return;
      }

      filter.capacity = { $gte: capacity };
    }

    const rooms = await Room.find(filter).sort({ floor: 1, roomNumber: 1 });
    res.json(rooms);
  })
);

router.get(
  '/availability',
  asyncHandler(async (req, res) => {
    const checkIn = parseDate(req.query.checkIn);
    const checkOut = parseDate(req.query.checkOut);

    if (!checkIn || !checkOut) {
      res.status(400).json({ message: 'Valid checkIn and checkOut dates are required.' });
      return;
    }

    if (checkOut.getTime() <= checkIn.getTime()) {
      res.status(400).json({ message: 'checkOut must be after checkIn.' });
      return;
    }

    const [rooms, overlappingBookings] = await Promise.all([
      Room.find({ isActive: true }).sort({ floor: 1, roomNumber: 1 }).lean(),
      Booking.find({
        status: { $ne: 'cancelled' },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn },
      })
        .select('room')
        .lean(),
    ]);

    const bookedRoomIds = new Set(
      overlappingBookings.map((booking) => String(booking.room))
    );

    const roomsWithAvailability = rooms.map((room) => ({
      ...room,
      isAvailable: room.isActive && !bookedRoomIds.has(String(room._id)),
    }));

    res.json(roomsWithAvailability);
  })
);

router.get(
  '/:id/booked-dates',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid room identifier.' });
      return;
    }

    const roomExists = await Room.exists({ _id: id });

    if (!roomExists) {
      res.status(404).json({ message: 'Room not found.' });
      return;
    }

    const bookings = await Booking.find({
      room: id,
      status: { $ne: 'cancelled' },
    })
      .select('checkIn checkOut status')
      .sort({ checkIn: 1 })
      .lean();

    res.json(
      bookings.map((booking) => ({
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        status: booking.status,
      }))
    );
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid room identifier.' });
      return;
    }

    const room = await Room.findById(id);

    if (!room) {
      res.status(404).json({ message: 'Room not found.' });
      return;
    }

    const bookedDateRanges = await Booking.find({
      room: room._id,
      status: { $ne: 'cancelled' },
    })
      .select('checkIn checkOut status')
      .sort({ checkIn: 1 })
      .lean();

    res.json({
      ...room.toObject(),
      bookedDateRanges: bookedDateRanges.map((booking) => ({
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        status: booking.status,
      })),
    });
  })
);

router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const roomNumber = toTrimmedString(req.body?.roomNumber);
    const floor = parseNumber(req.body?.floor);
    const title = toTrimmedString(req.body?.title);
    const type = parseRoomType(req.body?.type);
    const pricePerNight = parseNumber(req.body?.pricePerNight);
    const capacity = parseNumber(req.body?.capacity);
    const sizeSqm = parseNumber(req.body?.sizeSqm);
    const description = toTrimmedString(req.body?.description);
    const offerTitle =
      req.body?.offerTitle === undefined
        ? ''
        : toTrimmedString(req.body.offerTitle);
    const offerDescription =
      req.body?.offerDescription === undefined
        ? ''
        : toTrimmedString(req.body.offerDescription);
    const offerPrice =
      req.body?.offerPrice === undefined || req.body.offerPrice === null || req.body.offerPrice === ''
        ? undefined
        : parseNumber(req.body.offerPrice);

    if (
      !roomNumber ||
      floor === null ||
      !title ||
      !type ||
      pricePerNight === null ||
      capacity === null ||
      sizeSqm === null ||
      !description
    ) {
      res.status(400).json({
        message:
          'roomNumber, floor, title, type, pricePerNight, capacity, sizeSqm and description are required.',
      });
      return;
    }

    if (!Number.isInteger(floor) || floor < 1 || floor > 3) {
      res.status(400).json({ message: 'Floor must be an integer between 1 and 3.' });
      return;
    }

    if (pricePerNight < 0) {
      res.status(400).json({ message: 'pricePerNight cannot be negative.' });
      return;
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      res.status(400).json({ message: 'capacity must be a positive integer.' });
      return;
    }

    if (sizeSqm <= 0) {
      res.status(400).json({ message: 'sizeSqm must be greater than zero.' });
      return;
    }

    const amenities =
      req.body?.amenities === undefined ? [] : parseStringArray(req.body.amenities);
    const images =
      req.body?.images === undefined ? [] : parseStringArray(req.body.images);

    if (amenities === null) {
      res.status(400).json({ message: 'amenities must be an array of strings.' });
      return;
    }

    if (images === null) {
      res.status(400).json({ message: 'images must be an array of strings.' });
      return;
    }

    if (offerPrice !== undefined && (offerPrice === null || offerPrice < 0)) {
      res.status(400).json({ message: 'offerPrice must be a non-negative number.' });
      return;
    }

    let isActive = true;

    if (req.body?.isActive !== undefined) {
      const parsedIsActive = parseBoolean(req.body.isActive);

      if (parsedIsActive === null) {
        res.status(400).json({ message: 'isActive must be a boolean.' });
        return;
      }

      isActive = parsedIsActive;
    }

    let isFeatured = false;

    if (req.body?.isFeatured !== undefined) {
      const parsedIsFeatured = parseBoolean(req.body.isFeatured);

      if (parsedIsFeatured === null) {
        res.status(400).json({ message: 'isFeatured must be a boolean.' });
        return;
      }

      isFeatured = parsedIsFeatured;
    }

    const room = await Room.create({
      roomNumber,
      floor,
      title,
      type,
      pricePerNight,
      capacity,
      sizeSqm,
      description,
      amenities,
      images,
      isActive,
      isFeatured,
      offerTitle,
      offerDescription,
      ...(offerPrice !== undefined ? { offerPrice } : {}),
    });

    res.status(201).json(room);
  })
);

router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid room identifier.' });
      return;
    }

    const room = await Room.findById(id);

    if (!room) {
      res.status(404).json({ message: 'Room not found.' });
      return;
    }

    if (req.body?.roomNumber !== undefined) {
      const roomNumber = toTrimmedString(req.body.roomNumber);

      if (!roomNumber) {
        res.status(400).json({ message: 'roomNumber cannot be empty.' });
        return;
      }

      room.roomNumber = roomNumber;
    }

    if (req.body?.floor !== undefined) {
      const floor = parseNumber(req.body.floor);

      if (floor === null || !Number.isInteger(floor) || floor < 1 || floor > 3) {
        res.status(400).json({ message: 'Floor must be an integer between 1 and 3.' });
        return;
      }

      room.floor = floor;
    }

    if (req.body?.title !== undefined) {
      const title = toTrimmedString(req.body.title);

      if (!title) {
        res.status(400).json({ message: 'title cannot be empty.' });
        return;
      }

      room.title = title;
    }

    if (req.body?.type !== undefined) {
      const type = parseRoomType(req.body.type);

      if (!type) {
        res.status(400).json({ message: 'Invalid room type.' });
        return;
      }

      room.type = type;
    }

    if (req.body?.pricePerNight !== undefined) {
      const pricePerNight = parseNumber(req.body.pricePerNight);

      if (pricePerNight === null || pricePerNight < 0) {
        res.status(400).json({ message: 'pricePerNight must be a non-negative number.' });
        return;
      }

      room.pricePerNight = pricePerNight;
    }

    if (req.body?.capacity !== undefined) {
      const capacity = parseNumber(req.body.capacity);

      if (capacity === null || !Number.isInteger(capacity) || capacity < 1) {
        res.status(400).json({ message: 'capacity must be a positive integer.' });
        return;
      }

      room.capacity = capacity;
    }

    if (req.body?.sizeSqm !== undefined) {
      const sizeSqm = parseNumber(req.body.sizeSqm);

      if (sizeSqm === null || sizeSqm <= 0) {
        res.status(400).json({ message: 'sizeSqm must be greater than zero.' });
        return;
      }

      room.sizeSqm = sizeSqm;
    }

    if (req.body?.description !== undefined) {
      const description = toTrimmedString(req.body.description);

      if (!description) {
        res.status(400).json({ message: 'description cannot be empty.' });
        return;
      }

      room.description = description;
    }

    if (req.body?.amenities !== undefined) {
      const amenities = parseStringArray(req.body.amenities);

      if (amenities === null) {
        res.status(400).json({ message: 'amenities must be an array of strings.' });
        return;
      }

      room.amenities = amenities;
    }

    if (req.body?.images !== undefined) {
      const images = parseStringArray(req.body.images);

      if (images === null) {
        res.status(400).json({ message: 'images must be an array of strings.' });
        return;
      }

      room.images = images;
    }

    if (req.body?.isActive !== undefined) {
      const isActive = parseBoolean(req.body.isActive);

      if (isActive === null) {
        res.status(400).json({ message: 'isActive must be a boolean.' });
        return;
      }

      room.isActive = isActive;
    }

    if (req.body?.isFeatured !== undefined) {
      const isFeatured = parseBoolean(req.body.isFeatured);

      if (isFeatured === null) {
        res.status(400).json({ message: 'isFeatured must be a boolean.' });
        return;
      }

      room.isFeatured = isFeatured;
    }

    if (req.body?.offerTitle !== undefined) {
      room.offerTitle = toTrimmedString(req.body.offerTitle);
    }

    if (req.body?.offerDescription !== undefined) {
      room.offerDescription = toTrimmedString(req.body.offerDescription);
    }

    if (req.body?.offerPrice !== undefined) {
      if (req.body.offerPrice === null || req.body.offerPrice === '') {
        room.offerPrice = undefined;
      } else {
        const offerPrice = parseNumber(req.body.offerPrice);

        if (offerPrice === null || offerPrice < 0) {
          res.status(400).json({ message: 'offerPrice must be a non-negative number.' });
          return;
        }

        room.offerPrice = offerPrice;
      }
    }

    await room.save();
    res.json(room);
  })
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid room identifier.' });
      return;
    }

    const room = await Room.findByIdAndDelete(id);

    if (!room) {
      res.status(404).json({ message: 'Room not found.' });
      return;
    }

    res.json({ message: 'Room deleted successfully.' });
  })
);

export default router;
