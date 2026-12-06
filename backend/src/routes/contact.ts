import { Router } from 'express';
import { ContactMessage } from '../models/ContactMessage';
import { contactLimiter } from '../middleware/rateLimit';
import { asyncHandler } from '../utils/asyncHandler';
import { EMAIL_PATTERN, toTrimmedString } from '../utils/validation';

const router = Router();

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

    const contactMessage = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json(toPublicContactMessage(contactMessage));
  })
);

export default router;
