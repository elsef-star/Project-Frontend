import { NextFunction, Request, RequestHandler, Response } from 'express';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyToken } from '../utils/jwt';

export const protect = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Not authorized. A Bearer token is required.' });
      return;
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      res.status(401).json({ message: 'Not authorized. A Bearer token is required.' });
      return;
    }

    let payload;

    try {
      payload = verifyToken(token);
    } catch {
      res.status(401).json({ message: 'Invalid or expired token.' });
      return;
    }

    const user = await User.findById(payload.id).select('role isBlocked').lean();

    if (!user) {
      res.status(401).json({ message: 'The user belonging to this token no longer exists.' });
      return;
    }

    if (user.isBlocked) {
      res.status(403).json({ message: 'Account is suspended' });
      return;
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  }
);

export const adminOnly: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    res.status(401).json({ message: 'Not authorized.' });
    return;
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({ message: 'Forbidden. Administrator access is required.' });
    return;
  }

  next();
};
