import { Router } from 'express';
import { adminOnly, protect } from '../middleware/auth';
import { contactLimiter } from '../middleware/rateLimit';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { Room } from '../models/Room';
import { SupportThread } from '../models/SupportThread';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { isValidObjectId, roundCurrency, toTrimmedString } from '../utils/validation';
import { toPublicSupportThread } from '../routes/support';

const router = Router();

interface PublicUserSource {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  isBlocked?: boolean;
  createdAt: Date;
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

// --- Support chat (admin) ---

router.get(
  '/support',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const status = toTrimmedString(req.query.status);
    const filter: Record<string, unknown> = {};

    if (status === 'open' || status === 'replied' || status === 'closed') {
      filter.status = status;
    }

    const [threads, openCount, unreadCount] = await Promise.all([
      SupportThread.find(filter).sort({ updatedAt: -1, createdAt: -1 }).lean(),
      SupportThread.countDocuments({ status: 'open' }),
      SupportThread.countDocuments({ adminUnread: true }),
    ]);

    res.json({
      threads: threads.map((thread) => toPublicSupportThread(thread as any)),
      openCount,
      unreadCount,
    });
  })
);

router.post(
  '/support/:id/reply',
  contactLimiter,
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid thread identifier.' });
      return;
    }

    const message = toTrimmedString(req.body?.message);

    if (message.length < 1 || message.length > 2000) {
      res.status(400).json({ message: 'Reply must be between 1 and 2000 characters.' });
      return;
    }

    const thread = await SupportThread.findById(id);

    if (!thread) {
      res.status(404).json({ message: 'Support thread not found.' });
      return;
    }

    thread.messages.push({
      senderRole: 'admin',
      senderName: 'Support Team',
      text: message,
      createdAt: new Date(),
    });
    thread.status = 'replied';
    thread.isRead = true;
    thread.adminUnread = false;
    await thread.save();

    res.json(toPublicSupportThread(thread));
  })
);

router.patch(
  '/support/:id/read',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid thread identifier.' });
      return;
    }

    const thread = await SupportThread.findById(id);

    if (!thread) {
      res.status(404).json({ message: 'Support thread not found.' });
      return;
    }

    const read =
      typeof req.body?.read === 'boolean' ? req.body.read : !thread.adminUnread;

    thread.adminUnread = !read;
    if (read) {
      thread.isRead = true;
    }
    await thread.save();

    res.json(toPublicSupportThread(thread));
  })
);

router.patch(
  '/support/:id/close',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid thread identifier.' });
      return;
    }

    const thread = await SupportThread.findById(id);

    if (!thread) {
      res.status(404).json({ message: 'Support thread not found.' });
      return;
    }

    const nextStatus =
      typeof req.body?.status === 'string' && ['open', 'replied', 'closed'].includes(req.body.status)
        ? req.body.status
        : thread.status === 'closed'
          ? 'open'
          : 'closed';

    thread.status = nextStatus as 'open' | 'replied' | 'closed';
    await thread.save();

    res.json(toPublicSupportThread(thread));
  })
);

// --- Legacy message endpoints (backward compatibility) ---

router.get(
  '/messages',
  protect,
  adminOnly,
  asyncHandler(async (_req, res) => {
    const [threads, unreadCount] = await Promise.all([
      SupportThread.find().sort({ updatedAt: -1, createdAt: -1 }).lean(),
      SupportThread.countDocuments({ adminUnread: true }),
    ]);

    // Legacy shape mapped to "message" style for old admin UI; new UI uses /support
    const messages = threads.map((t: any) => {
      const first = Array.isArray(t.messages) && t.messages.length > 0 ? t.messages[0] : null;
      return {
        id: String(t._id),
        name: t.userName ?? t.name ?? 'Guest',
        email: t.userEmail ?? t.email ?? '',
        subject: t.subject ?? 'General enquiry',
        message: first?.text ?? t.message ?? '',
        isRead: t.status !== 'open',
        status: t.status ?? 'open',
        createdAt: t.createdAt,
      };
    });

    res.json({ messages, unreadCount });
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

    const thread = await SupportThread.findById(id);

    if (!thread) {
      res.status(404).json({ message: 'Message not found.' });
      return;
    }

    thread.isRead = typeof req.body?.isRead === 'boolean' ? req.body.isRead : !thread.isRead;
    thread.adminUnread = !thread.isRead;
    await thread.save();

    const first = thread.messages[0];
    res.json({
      id: String(thread._id),
      name: thread.userName ?? thread.name ?? 'Guest',
      email: thread.userEmail ?? thread.email ?? '',
      subject: thread.subject,
      message: first?.text ?? thread.message ?? '',
      isRead: thread.isRead,
      status: thread.status,
      createdAt: thread.createdAt,
    });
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

    const thread = await SupportThread.findByIdAndDelete(id);

    if (!thread) {
      res.status(404).json({ message: 'Message not found.' });
      return;
    }

    res.json({ message: 'Message deleted successfully.' });
  })
);

export default router;
