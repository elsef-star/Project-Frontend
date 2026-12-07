import { Router } from 'express';
import { contactLimiter } from '../middleware/rateLimit';
import { SupportThread } from '../models/SupportThread';
import { asyncHandler } from '../utils/asyncHandler';
import { EMAIL_PATTERN, toTrimmedString } from '../utils/validation';

const router = Router();

function toPublicLegacy(message: {
  _id: unknown;
  userName?: string;
  userEmail?: string;
  subject: string;
  status: string;
  messages?: Array<{ senderRole: string; senderName: string; text: string; createdAt: Date }>;
  createdAt: Date;
  updatedAt?: Date;
}) {
  const first = message.messages?.[0];
  return {
    id: String(message._id),
    name: message.userName ?? first?.senderName ?? 'Guest',
    email: message.userEmail ?? '',
    subject: message.subject,
    message: first?.text ?? '',
    isRead: false,
    status: message.status,
    createdAt: message.createdAt,
  };
}

router.post(
  '/',
  contactLimiter,
  asyncHandler(async (req, res) => {
    const name = toTrimmedString(req.body?.name);
    const email = toTrimmedString(req.body?.email).toLowerCase();
    const subject = toTrimmedString(req.body?.subject) || 'General enquiry';
    const message = toTrimmedString(req.body?.message);

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ message: 'Name must be between 2 and 100 characters.' });
      return;
    }

    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      res.status(400).json({ message: 'A valid email address is required.' });
      return;
    }

    if (subject.length > 200) {
      res.status(400).json({ message: 'Subject cannot exceed 200 characters.' });
      return;
    }

    if (message.length < 10 || message.length > 2000) {
      res.status(400).json({
        message: 'Message must be between 10 and 2000 characters.',
      });
      return;
    }

    const thread = await SupportThread.create({
      userName: name,
      userEmail: email,
      subject,
      status: 'open',
      messages: [
        {
          senderRole: 'customer',
          senderName: name,
          text: message,
          createdAt: new Date(),
        },
      ],
      // legacy mirror
      name,
      email,
      message,
      isRead: false,
    });

    res.status(201).json(toPublicLegacy(thread));
  })
);

export default router;
