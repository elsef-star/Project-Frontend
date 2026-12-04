import { Router } from 'express';
import { adminOnly, protect } from '../middleware/auth';
import { Booking } from '../models/Booking';
import { Room } from '../models/Room';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { isValidObjectId } from '../utils/validation';

const router = Router();

interface PublicUserSource {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}

function toPublicUser(user: PublicUserSource) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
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
  '/users/:id/role',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const role = req.body?.role;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid user identifier.' });
      return;
    }

    if (role !== 'user' && role !== 'admin') {
      res.status(400).json({ message: 'role must be either "user" or "admin".' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    res.json(toPublicUser(user));
  })
);

export default router;
