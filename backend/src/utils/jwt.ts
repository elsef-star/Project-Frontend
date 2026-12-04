import jwt, { JwtPayload } from 'jsonwebtoken';
import type { UserRole } from '../models/User';

export interface AuthTokenPayload extends JwtPayload {
  id: string;
  role: UserRole;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set');
  }

  return secret;
}

export function signToken(payload: { id: string; role: UserRole }): string {
  return jwt.sign(
    { id: payload.id, role: payload.role },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, getJwtSecret());

  if (typeof decoded === 'string' || !decoded || typeof decoded.id !== 'string') {
    throw new Error('Invalid token payload');
  }

  if (decoded.role !== 'user' && decoded.role !== 'admin') {
    throw new Error('Invalid token role');
  }

  return {
    ...decoded,
    id: decoded.id,
    role: decoded.role,
  };
}
