import { Document, Schema, Types, model } from 'mongoose';

export type SupportStatus = 'open' | 'replied' | 'closed';
export type SupportSenderRole = 'customer' | 'admin';

export interface ISupportMessage {
  senderRole: SupportSenderRole;
  senderName: string;
  text: string;
  createdAt: Date;
}

export interface ISupportThread extends Document {
  user?: Types.ObjectId;
  userName: string;
  userEmail: string;
  subject: string;
  status: SupportStatus;
  adminUnread: boolean;
  messages: ISupportMessage[];
  // Legacy fields kept for backward compatibility with older contact messages.
  name?: string;
  email?: string;
  message?: string;
  isRead?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const supportMessageSchema = new Schema<ISupportMessage>(
  {
    senderRole: {
      type: String,
      enum: ['customer', 'admin'],
      required: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Sender name cannot exceed 100 characters'],
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: [1, 'Message cannot be empty'],
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const supportThreadSchema = new Schema<ISupportThread>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    userName: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    userEmail: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'A valid email is required'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [200, 'Subject cannot exceed 200 characters'],
      default: 'General enquiry',
    },
    status: {
      type: String,
      enum: ['open', 'replied', 'closed'],
      default: 'open',
      index: true,
    },
    adminUnread: {
      type: Boolean,
      default: true,
      index: true,
    },
    messages: {
      type: [supportMessageSchema],
      default: [],
    },
    // Legacy compatibility
    name: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    message: { type: String, trim: true },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

supportThreadSchema.index({ updatedAt: -1 });
supportThreadSchema.index({ user: 1, updatedAt: -1 });

export const SupportThread = model<ISupportThread>('ContactMessage', supportThreadSchema);
// Backward-compatible alias
export const ContactMessage = SupportThread;
