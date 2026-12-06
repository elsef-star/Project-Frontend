import { Router } from 'express';
import { adminOnly, protect } from '../middleware/auth';
import { Booking } from '../models/Booking';
import { ContactMessage } from '../models/ContactMessage';
import { Review } from '../models/Review';
import { Room } from '../models/Room';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { isValidObjectId, roundCurrency } from '../utils/validation';

const router = Router();

interface PublicUserSource {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  isBlocked?: boolean;
  createdAt: Date;
}

interface ContactMessageSource {
  _id: unknown;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

function toPublicContactMessage(message: ContactMessageSource) {
  return {
    id: String(message._id),
    name: message.name,
    email: message.email,
    subject: message.subject,
    message: message.message,
    isRead: message.isRead,
    createdAt: message.createdAt,
  };
}

function toPublicUser(user: PublicUserSource) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isBlocked: Boolean(user.isBlocked),
    createdAt: user.createdAt,
  };
}

function isPrimaryAdmin(email: string): boolean {
  const configured = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  return configured !== '' && email.toLowerCase() === configured;
}

router.get(
  '/rooms',
  protect,
  adminOnly,
  asyncHandler(async (_req, res) => {
    const rooms = await Room.find().sort({ floor: 1, roomNumber: 1 });
    res.json(rooms);
  })
);

router.get(
  '/stats',
  protect,
  adminOnly,
  asyncHandler(async (_req, res) => {
    const now = new Date();

    const [
      revenueResult,
      totalBookings,
      activeRooms,
      totalUsers,
      pendingBookings,
      occupiedRoomIds,
      recentBookings,
      revenueByType,
      statusBreakdown,
    ] = await Promise.all([
      Booking.aggregate<{ _id: null; total: number }>([
        { $match: { status: 'confirmed' } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Booking.countDocuments(),
      Room.countDocuments({ isActive: true }),
      User.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.distinct('room', {
        status: 'confirmed',
        checkIn: { $lte: now },
        checkOut: { $gt: now },
      }),
      Booking.find()
        .populate('user', 'name email')
        .populate('room', 'roomNumber title type')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Booking.aggregate<{ _id: string; revenue: number; bookings: number }>([
        { $match: { status: 'confirmed' } },
        {
          $lookup: {
            from: Room.collection.name,
            localField: 'room',
            foreignField: '_id',
            as: 'roomDoc',
          },
        },
        { $unwind: '$roomDoc' },
        {
          $group: {
            _id: '$roomDoc.type',
            revenue: { $sum: '$totalPrice' },
            bookings: { $sum: 1 },
          },
        },
        { $sort: { revenue: -1 } },
      ]),
      Booking.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const occupiedActiveRooms = await Room.countDocuments({
      _id: { $in: occupiedRoomIds },
      isActive: true,
    });

    const totalRevenue = revenueResult[0]?.total ?? 0;
    const occupancyRate =
      activeRooms > 0
        ? Math.round((occupiedActiveRooms / activeRooms) * 1000) / 10
        : 0;

    res.json({
      totalRevenue,
      totalBookings,
      activeRooms,
      occupancyRate,
      totalUsers,
      pendingBookings,
      recentBookings,
      revenueByType: revenueByType.map((entry) => ({
        type: entry._id,
        revenue: entry.revenue,
        bookings: entry.bookings,
      })),
      statusBreakdown: statusBreakdown.map((entry) => ({
        status: entry._id,
        count: entry.count,
      })),
    });
  })
);

router.get(
  '/users',
  protect,
  adminOnly,
  asyncHandler(async (_req, res) => {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users.map(toPublicUser));
  })
);

router.patch(
  '/users/:id/block',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid user identifier.' });
      return;
    }

    const user = await User.findById(id);

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    if (user.role === 'admin' || isPrimaryAdmin(user.email)) {
      res.status(403).json({ message: 'The administrator account cannot be suspended.' });
      return;
    }

    user.isBlocked =
      typeof req.body?.isBlocked === 'boolean'
        ? req.body.isBlocked
        : !user.isBlocked;
    await user.save();

    res.json(toPublicUser(user));
  })
);

router.get(
  '/users/:id/bookings',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid user identifier.' });
      return;
    }

    const user = await User.findById(id).select('name email');

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    const bookings = await Booking.find({ user: id })
      .populate('room', 'roomNumber title type pricePerNight')
      .sort({ createdAt: -1 });

    const totalSpend = roundCurrency(
      bookings
        .filter((booking) => booking.status !== 'cancelled')
        .reduce((total, booking) => total + booking.totalPrice, 0)
    );

    res.json({
      bookings,
      bookingCount: bookings.length,
      totalSpend,
    });
  })
);

router.delete(
  '/users/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid user identifier.' });
      return;
    }

    const user = await User.findById(id).select('name email role');

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    if (user.role === 'admin' || isPrimaryAdmin(user.email)) {
      res.status(403).json({ message: 'Administrator accounts cannot be deleted.' });
      return;
    }

    await Promise.all([
      Booking.deleteMany({ user: id }),
      Review.deleteMany({ user: id }),
    ]);
    await User.findByIdAndDelete(id);

    res.json({ message: 'User deleted successfully.' });
  })
);

router.get(
  '/messages',
  protect,
  adminOnly,
  asyncHandler(async (_req, res) => {
    const [messages, unreadCount] = await Promise.all([
      ContactMessage.find().sort({ createdAt: -1 }).lean(),
      ContactMessage.countDocuments({ isRead: false }),
    ]);

    res.json({
      messages: messages.map(toPublicContactMessage),
      unreadCount,
    });
  })
);

router.patch(
  '/messages/:id/read',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid message identifier.' });
      return;
    }

    const message = await ContactMessage.findById(id);

    if (!message) {
      res.status(404).json({ message: 'Message not found.' });
      return;
    }

    message.isRead =
      typeof req.body?.isRead === 'boolean'
        ? req.body.isRead
        : !message.isRead;
    await message.save();

    res.json(toPublicContactMessage(message));
  })
);

router.delete(
  '/messages/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid message identifier.' });
      return;
    }

    const message = await ContactMessage.findByIdAndDelete(id);

    if (!message) {
      res.status(404).json({ message: 'Message not found.' });
      return;
    }

    res.json({ message: 'Message deleted successfully.' });
  })
);

export default router;
