import { Router } from 'express';
import { Types } from 'mongoose';
import { protect } from '../middleware/auth';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { Room } from '../models/Room';
import { asyncHandler } from '../utils/asyncHandler';
import { isValidObjectId, roundCurrency, toTrimmedString } from '../utils/validation';

const router = Router();
export const roomReviewRoutes = Router();

function toPublicReview(review: {
  _id: unknown;
  rating: number;
  comment: string;
  createdAt: Date;
  user: unknown;
  room: unknown;
  booking: unknown;
}) {
  return {
    id: String(review._id),
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
    user: review.user,
    room: review.room,
    booking: String(review.booking),
  };
}

async function recalculateRoomRating(roomId: string): Promise<void> {
  const [result] = await Review.aggregate<{
    _id: null;
    average: number;
    count: number;
  }>([
    { $match: { room: new Types.ObjectId(roomId) } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await Room.findByIdAndUpdate(roomId, {
    averageRating: roundCurrency(result?.average ?? 0),
    reviewCount: result?.count ?? 0,
  });
}

router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const bookingId = toTrimmedString(req.body?.booking);
    const rating = Number(req.body?.rating);
    const comment = toTrimmedString(req.body?.comment);

    if (!isValidObjectId(bookingId)) {
      res.status(400).json({ message: 'A valid booking is required.' });
      return;
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ message: 'Rating must be an integer between 1 and 5.' });
      return;
    }

    if (comment.length < 10 || comment.length > 1000) {
      res.status(400).json({
        message: 'Comment must be between 10 and 1000 characters.',
      });
      return;
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      res.status(404).json({ message: 'Booking not found.' });
      return;
    }

    if (booking.user.toString() !== req.user?.id) {
      res.status(403).json({ message: 'You can only review your own stays.' });
      return;
    }

    if (booking.status !== 'confirmed') {
      res.status(400).json({
        message: 'Only confirmed stays can be reviewed.',
      });
      return;
    }

    const existing = await Review.exists({ booking: booking._id });

    if (existing) {
      res.status(409).json({ message: 'You have already reviewed this stay.' });
      return;
    }

    try {
      const review = await Review.create({
        user: req.user?.id,
        room: booking.room,
        booking: booking._id,
        rating,
        comment,
      });

      await recalculateRoomRating(booking.room.toString());
      await review.populate('user', 'name');
      await review.populate('room', 'roomNumber title type');

      res.status(201).json(toPublicReview(review.toObject()));
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        res.status(409).json({ message: 'You have already reviewed this stay.' });
        return;
      }

      throw error;
    }
  })
);

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const reviews = await Review.find({ rating: { $gte: 4 } })
      .populate('user', 'name')
      .populate('room', 'roomNumber title type')
      .sort({ createdAt: -1 })
      .limit(6);

    res.json(reviews.map((review) => toPublicReview(review.toObject())));
  })
);

router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({ user: req.user?.id })
      .populate('room', 'roomNumber title type')
      .sort({ createdAt: -1 });

    res.json(reviews.map((review) => toPublicReview(review.toObject())));
  })
);

roomReviewRoutes.get(
  '/:id/reviews',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid room identifier.' });
      return;
    }

    const reviews = await Review.find({ room: id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json(reviews.map((review) => toPublicReview(review.toObject())));
  })
);

export default router;
