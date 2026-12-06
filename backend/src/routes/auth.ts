import { Router } from 'express';
import { protect } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimit';
import { IUserPreferences, User, UserRole } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { signToken } from '../utils/jwt';
import { EMAIL_PATTERN, toTrimmedString } from '../utils/validation';

const router = Router();

interface PublicUserSource {
  _id: unknown;
  name: string;
  email: string;
  role: UserRole;
  isBlocked?: boolean;
  phone?: string;
  preferences?: IUserPreferences;
  createdAt: Date;
}

const FLOOR_PREFERENCES = ['Any', '1st', '2nd', '3rd'];
const PILLOW_PREFERENCES = ['Memory Foam', 'Feather', 'Hypoallergenic'];

function toPublicUser(user: PublicUserSource) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isBlocked: Boolean(user.isBlocked),
    phone: user.phone,
    preferences: user.preferences,
    createdAt: user.createdAt,
  };
}

router.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const name = toTrimmedString(req.body?.name);
    const email = toTrimmedString(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !email || !password) {
      res.status(400).json({ message: 'Name, email and password are required.' });
      return;
    }

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ message: 'Name must be between 2 and 100 characters.' });
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      res.status(400).json({ message: 'Please provide a valid email address.' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ message: 'Password must be at least 8 characters.' });
      return;
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      res.status(409).json({ message: 'An account with this email already exists.' });
      return;
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'user',
    });

    const token = signToken({ id: user._id.toString(), role: user.role });

    res.status(201).json({
      token,
      user: toPublicUser(user),
    });
  })
);

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = toTrimmedString(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    if (user.isBlocked) {
      res.status(403).json({ message: 'Account is suspended' });
      return;
    }

    const token = signToken({ id: user._id.toString(), role: user.role });

    res.json({
      token,
      user: toPublicUser(user),
    });
  })
);

router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?.id).select('-password');

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    res.json({ user: toPublicUser(user) });
  })
);

router.patch(
  '/profile',
  protect,
  asyncHandler(async (req, res) => {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Not authorized.' });
      return;
    }

    const user = await User.findById(userId).select('+password');

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    if (req.body?.name !== undefined) {
      const name = toTrimmedString(req.body.name);

      if (name.length < 2 || name.length > 100) {
        res.status(400).json({ message: 'Name must be between 2 and 100 characters.' });
        return;
      }

      user.name = name;
    }

    if (req.body?.phone !== undefined) {
      const phone = toTrimmedString(req.body.phone);

      if (phone.length > 30) {
        res.status(400).json({ message: 'Phone number cannot exceed 30 characters.' });
        return;
      }

      user.phone = phone || undefined;
    }

    if (req.body?.preferences !== undefined) {
      const source =
        typeof req.body.preferences === 'object' && req.body.preferences !== null
          ? (req.body.preferences as Record<string, unknown>)
          : {};
      const current = user.preferences;
      const nextPreferences: IUserPreferences = {
        floorPreference: current?.floorPreference ?? 'Any',
        pillowType: current?.pillowType ?? 'Memory Foam',
        dietaryNotes: current?.dietaryNotes ?? '',
        emailNotifications: current?.emailNotifications ?? true,
      };

      if (source.floorPreference !== undefined) {
        const floorPreference = toTrimmedString(source.floorPreference);

        if (!FLOOR_PREFERENCES.includes(floorPreference)) {
          res.status(400).json({ message: 'Invalid floor preference.' });
          return;
        }

        nextPreferences.floorPreference = floorPreference;
      }

      if (source.pillowType !== undefined) {
        const pillowType = toTrimmedString(source.pillowType);

        if (!PILLOW_PREFERENCES.includes(pillowType)) {
          res.status(400).json({ message: 'Invalid pillow preference.' });
          return;
        }

        nextPreferences.pillowType = pillowType;
      }

      if (source.dietaryNotes !== undefined) {
        const dietaryNotes = toTrimmedString(source.dietaryNotes);

        if (dietaryNotes.length > 500) {
          res.status(400).json({ message: 'Dietary notes cannot exceed 500 characters.' });
          return;
        }

        nextPreferences.dietaryNotes = dietaryNotes;
      }

      if (source.emailNotifications !== undefined) {
        if (typeof source.emailNotifications !== 'boolean') {
          res.status(400).json({ message: 'emailNotifications must be a boolean.' });
          return;
        }

        nextPreferences.emailNotifications = source.emailNotifications;
      }

      user.preferences = nextPreferences;
    }

    const currentPassword =
      req.body?.currentPassword === undefined
        ? ''
        : typeof req.body.currentPassword === 'string'
          ? req.body.currentPassword
          : '';
    const newPassword =
      req.body?.newPassword === undefined
        ? ''
        : typeof req.body.newPassword === 'string'
          ? req.body.newPassword
          : '';

    if (currentPassword || newPassword) {
      if (!currentPassword || !newPassword) {
        res.status(400).json({
          message: 'Both currentPassword and newPassword are required.',
        });
        return;
      }

      if (!(await user.comparePassword(currentPassword))) {
        res.status(401).json({ message: 'Your current password is incorrect.' });
        return;
      }

      if (newPassword.length < 8) {
        res.status(400).json({ message: 'New password must be at least 8 characters.' });
        return;
      }

      user.password = newPassword;
    }

    await user.save();

    res.json({ user: toPublicUser(user) });
  })
);

export default router;
