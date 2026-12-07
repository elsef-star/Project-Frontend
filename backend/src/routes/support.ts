import { Router } from 'express';
import { protect } from '../middleware/auth';
import { contactLimiter } from '../middleware/rateLimit';
import { SupportThread } from '../models/SupportThread';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { EMAIL_PATTERN, isValidObjectId, toTrimmedString } from '../utils/validation';

const router = Router();

interface SupportMessageSource {
  senderRole: 'customer' | 'admin';
  senderName: string;
  text: string;
  createdAt: Date;
}

interface SupportThreadSource {
  _id: unknown;
  user?: unknown;
  userName?: string;
  userEmail?: string;
  subject: string;
  status: 'open' | 'replied' | 'closed';
  adminUnread?: boolean;
  messages?: SupportMessageSource[];
  name?: string;
  email?: string;
  message?: string;
  createdAt: Date;
  updatedAt?: Date;
}

function normalizeMessages(thread: SupportThreadSource): SupportMessageSource[] {
  if (Array.isArray(thread.messages) && thread.messages.length > 0) {
    return thread.messages.map((m) => ({
      senderRole: m.senderRole,
      senderName: m.senderName,
      text: m.text,
      createdAt: m.createdAt,
    }));
  }

  // Legacy contact message compatibility
  if (thread.message) {
    return [
      {
        senderRole: 'customer',
        senderName: thread.userName ?? thread.name ?? 'Guest',
        text: thread.message,
        createdAt: thread.createdAt,
      },
    ];
  }

  return [];
}

export function toPublicSupportThread(thread: SupportThreadSource) {
  const messages = normalizeMessages(thread);

  return {
    id: String(thread._id),
    user: thread.user ? String(thread.user) : undefined,
    userName: thread.userName ?? thread.name ?? 'Guest',
    userEmail: thread.userEmail ?? thread.email ?? '',
    subject: thread.subject || 'General enquiry',
    status: thread.status ?? 'open',
    adminUnread: thread.adminUnread === true,
    messages,
    lastMessageAt:
      (messages[messages.length - 1]?.createdAt ?? thread.updatedAt ?? thread.createdAt),
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt ?? thread.createdAt,
  };
}

function validateSubject(subject: string): string | null {
  if (subject.length > 200) {
    return 'Subject cannot exceed 200 characters.';
  }
  return null;
}

function validateMessageText(message: string): string | null {
  if (message.length < 1 || message.length > 2000) {
    return 'Message must be between 1 and 2000 characters.';
  }
  return null;
}

router.post(
  '/',
  contactLimiter,
  protect,
  asyncHandler(async (req, res) => {
    const subject = toTrimmedString(req.body?.subject) || 'General enquiry';
    const message = toTrimmedString(req.body?.message);

    const subjectError = validateSubject(subject);
    if (subjectError) {
      res.status(400).json({ message: subjectError });
      return;
    }

    const msgError = validateMessageText(message);
    if (msgError) {
      res.status(400).json({ message: msgError });
      return;
    }

    const user = await User.findById(req.user?.id).select('name email');

    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    // Append to latest open/replied thread if subject matches? No - create new thread explicitly.
    // But also allow appending to an open thread when threadId is provided.
    const threadId = toTrimmedString(req.body?.threadId);

    if (threadId) {
      if (!isValidObjectId(threadId)) {
        res.status(400).json({ message: 'Invalid thread identifier.' });
        return;
      }

      const thread = await SupportThread.findOne({ _id: threadId, user: user._id });

      if (!thread) {
        res.status(404).json({ message: 'Support thread not found.' });
        return;
      }

      if (thread.status === 'closed') {
        res.status(400).json({ message: 'This chat has been closed by support.' });
        return;
      }

      thread.messages.push({
        senderRole: 'customer',
        senderName: user.name,
        text: message,
        createdAt: new Date(),
      });
      thread.status = 'open';
      thread.adminUnread = true;
      thread.userName = user.name;
      thread.userEmail = user.email;
      await thread.save();

      res.status(200).json(toPublicSupportThread(thread));
      return;
    }

    const thread = await SupportThread.create({
      user: user._id,
      userName: user.name,
      userEmail: user.email,
      subject,
      status: 'open',
      adminUnread: true,
      messages: [
        {
          senderRole: 'customer',
          senderName: user.name,
          text: message,
          createdAt: new Date(),
        },
      ],
      // legacy mirror
      name: user.name,
      email: user.email,
      message,
      isRead: false,
    });

    res.status(201).json(toPublicSupportThread(thread));
  })
);

router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const threads = await SupportThread.find({ user: req.user?.id })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    res.json(threads.map((thread) => toPublicSupportThread(thread as SupportThreadSource)));
  })
);

router.post(
  '/:id/messages',
  contactLimiter,
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid thread identifier.' });
      return;
    }

    const message = toTrimmedString(req.body?.message);
    const msgError = validateMessageText(message);
    if (msgError) {
      res.status(400).json({ message: msgError });
      return;
    }

    const user = await User.findById(req.user?.id).select('name email');
    if (!user) {
      res.status(404).json({ message: 'User not found.' });
      return;
    }

    const thread = await SupportThread.findOne({ _id: id, user: user._id });

    if (!thread) {
      res.status(404).json({ message: 'Support thread not found.' });
      return;
    }

    if (thread.status === 'closed') {
      res.status(400).json({ message: 'This chat has been closed by support.' });
      return;
    }

    thread.messages.push({
      senderRole: 'customer',
      senderName: user.name,
      text: message,
      createdAt: new Date(),
    });
    thread.status = 'open';
    thread.userName = user.name;
    thread.userEmail = user.email;
    await thread.save();

    res.json(toPublicSupportThread(thread));
  })
);

export default router;
