import { randomBytes } from 'crypto';
import type { HydratedDocument } from 'mongoose';
import type { Request } from 'express';
import { Router } from 'express';
import { protect } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimit';
import { IUser, IUserPreferences, User, UserRole } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { signToken } from '../utils/jwt';
import {
  EMAIL_PATTERN,
  isValidObjectId,
  toTrimmedString,
} from '../utils/validation';

const router = Router();

interface PublicUserSource {
  _id: unknown;
  name: string;
  email: string;
  role: UserRole;
  isBlocked?: boolean;
  avatar?: string;
  phone?: string;
  nationality?: string;
  preferences?: IUserPreferences;
  createdAt: Date;
}

const BED_TYPES = ['Any', 'King', 'Twin', 'Suite'];
const FLOOR_PREFERENCES = [
  'Any',
  '1st',
  '2nd',
  '3rd',
  'High Floor',
  'Sea View',
  'Quiet Wing',
];
const PILLOW_PREFERENCES = ['Memory Foam', 'Feather', 'Hypoallergenic'];
const MAX_AVATAR_BYTES = 300 * 1024;
const DATA_IMAGE_PATTERN = /^data:image\/(jpeg|jpg|png|webp);base64,/i;

function validateAvatar(value: string): string | null {
  if (value === '') {
    return null;
  }

  if (DATA_IMAGE_PATTERN.test(value)) {
    const base64 = value.slice(value.indexOf(',') + 1);

    if (!/^[A-Za-z0-9+/=]+$/.test(base64)) {
      return 'Please upload a valid image file.';
    }

    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    const bytes = Math.floor((base64.length * 3) / 4) - padding;

    if (bytes > MAX_AVATAR_BYTES) {
      return 'Profile photo must be under 300KB. Please upload a smaller image.';
    }

    return null;
  }

  if (/^https?:\/\/\S+$/i.test(value) && value.length <= 2048) {
    return null;
  }

  return 'Profile photo must be a JPEG, PNG or WebP image.';
}

function configuredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
}

async function findOrCreatePrimaryAdmin(): Promise<HydratedDocument<IUser> | null> {
  const email = configuredAdminEmail();

  if (!email) {
    return null;
  }

  const existing = await User.findOne({ email }).select('+password');

  if (existing) {
    return existing;
  }

  const created = await User.create({
    name: 'Administrator',
    email,
    password: process.env.ADMIN_PASSWORD || randomBytes(32).toString('hex'),
    role: 'admin',
  });

  return created as unknown as HydratedDocument<IUser>;
}

async function findProfileUser(
  req: Request
): Promise<HydratedDocument<IUser> | null> {
  const userId = toTrimmedString(req.user?.id);
  const isAdmin = req.user?.role === 'admin' || userId === 'admin';

  if (isAdmin) {
    const admin = await findOrCreatePrimaryAdmin();

    if (admin) {
      return admin;
    }
  }

  if (isValidObjectId(userId)) {
    const user = await User.findById(userId).select('+password');
    return user as unknown as HydratedDocument<IUser> | null;
  }

  return null;
}

function toPublicUser(user: PublicUserSource) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isBlocked: Boolean(user.isBlocked),
    avatar: user.avatar ?? '',
    phone: user.phone ?? '',
    nationality: user.nationality ?? '',
    preferences: user.preferences
      ? { ...user.preferences, bedType: user.preferences.bedType ?? 'Any' }
      : user.preferences,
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

    let user = await User.findOne({ email }).select('+password');

    if (
      !user &&
      email === configuredAdminEmail() &&
      password === (process.env.ADMIN_PASSWORD ?? '')
    ) {
      user = await findOrCreatePrimaryAdmin();
    }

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
    const user = await findProfileUser(req);

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    res.json({ user: toPublicUser(user) });
  })
);

router.get(
  '/profile',
  protect,
  asyncHandler(async (req, res) => {
    const user = await findProfileUser(req);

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

    const user = await findProfileUser(req);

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

    if (req.body?.nationality !== undefined) {
      const nationality = toTrimmedString(req.body.nationality);

      if (nationality.length > 80) {
        res.status(400).json({ message: 'Nationality cannot exceed 80 characters.' });
        return;
      }

      user.nationality = nationality;
    }

    if (req.body?.avatar !== undefined) {
      const avatar = typeof req.body.avatar === 'string' ? req.body.avatar.trim() : '';
      const avatarError = validateAvatar(avatar);

      if (avatarError) {
        res.status(400).json({ message: avatarError });
        return;
      }

      user.avatar = avatar;
    }

    if (req.body?.preferences !== undefined) {
      const source =
        typeof req.body.preferences === 'object' && req.body.preferences !== null
          ? (req.body.preferences as Record<string, unknown>)
          : {};
      const current = user.preferences;
      const nextPreferences: IUserPreferences = {
        bedType: current?.bedType ?? 'Any',
        floorPreference: current?.floorPreference ?? 'Any',
        pillowType: current?.pillowType ?? 'Memory Foam',
        dietaryNotes: current?.dietaryNotes ?? '',
        emailNotifications: current?.emailNotifications ?? true,
      };

      if (source.bedType !== undefined) {
        const bedType = toTrimmedString(source.bedType);

        if (!BED_TYPES.includes(bedType)) {
          res.status(400).json({ message: 'Invalid bed type preference.' });
          return;
        }

        nextPreferences.bedType = bedType;
      }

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

router.patch(
  '/password',
  protect,
  asyncHandler(async (req, res) => {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Not authorized.' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newPassword) {
      res.status(400).json({
        message: 'Current password and new password are required.',
      });
      return;
    }

    const user = await findProfileUser(req);

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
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

    if (newPassword === currentPassword) {
      res.status(400).json({
        message: 'Your new password must be different from your current password.',
      });
      return;
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Your password has been updated.' });
  })
);

export default router;
