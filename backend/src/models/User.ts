import bcrypt from 'bcryptjs';
import { Document, Schema, model } from 'mongoose';

export type UserRole = 'user' | 'admin';

export interface IUserPreferences {
  bedType: string;
  floorPreference: string;
  pillowType: string;
  dietaryNotes: string;
  emailNotifications: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isBlocked: boolean;
  avatar?: string;
  phone?: string;
  nationality?: string;
  preferences?: IUserPreferences;
  createdAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const preferencesSchema = new Schema<IUserPreferences>(
  {
    bedType: {
      type: String,
      enum: ['Any', 'King', 'Twin', 'Suite'],
      default: 'Any',
    },
    floorPreference: {
      type: String,
      enum: [
        'Any',
        '1st',
        '2nd',
        '3rd',
        'High Floor',
        'Sea View',
        'Quiet Wing',
      ],
      default: 'Any',
    },
    pillowType: {
      type: String,
      enum: ['Memory Foam', 'Feather', 'Hypoallergenic'],
      default: 'Memory Foam',
    },
    dietaryNotes: {
      type: String,
      trim: true,
      maxlength: [500, 'Dietary notes cannot exceed 500 characters'],
      default: '',
    },
    emailNotifications: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
  avatar: {
    type: String,
    default: '',
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [30, 'Phone number cannot exceed 30 characters'],
  },
  nationality: {
    type: String,
    trim: true,
    default: '',
    maxlength: [80, 'Nationality cannot exceed 80 characters'],
  },
  preferences: {
    type: preferencesSchema,
    default: () => ({
      bedType: 'Any',
      floorPreference: 'Any',
      pillowType: 'Memory Foam',
      dietaryNotes: '',
      emailNotifications: true,
    }),
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
    return;
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    delete (returnedObject as { password?: string }).password;
    return returnedObject;
  },
});

export const User = model<IUser>('User', userSchema);
