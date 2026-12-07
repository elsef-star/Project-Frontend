import cors, { CorsOptions } from 'cors';
import express from 'express';
import helmet from 'helmet';
import adminRoutes from './routes/admin';
import authRoutes from './routes/auth';
import bookingRoutes from './routes/bookings';
import contactRoutes from './routes/contact';
import roomRoutes from './routes/rooms';
import reviewRoutes, { roomReviewRoutes } from './routes/reviews';
import supportRoutes from './routes/support';
import { errorHandler, notFound } from './middleware/errorHandler';
import { sanitizePayload } from './middleware/sanitize';

const app = express();

function normalizeOrigin(value: string): string | null {
  try {
    const url = new URL(value.trim());

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }

    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

const allowedOrigins = new Set<string>();

(process.env.FRONTEND_URL ?? '')
  .split(',')
  .forEach((origin) => {
    const normalized = normalizeOrigin(origin);

    if (normalized) {
      allowedOrigins.add(normalized);
    }
  });

if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.add('http://localhost:5173');
}

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) {
    return true;
  }

  const normalized = normalizeOrigin(origin);
  return normalized !== null && allowedOrigins.has(normalized);
}

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizePayload);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Caspian Horizon Hotel API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/rooms', roomReviewRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/reviews', reviewRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
