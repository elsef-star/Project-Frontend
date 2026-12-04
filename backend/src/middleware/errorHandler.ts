import { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';

interface AppError extends Error {
  status?: number;
  code?: number;
  body?: unknown;
}

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let status = 500;
  let message = 'Internal server error';

  if (error instanceof mongoose.Error.ValidationError) {
    status = 400;
    message =
      Object.values(error.errors)
        .map((validationError) => validationError.message)
        .join(', ') || 'Validation failed';
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'Invalid identifier supplied.';
  } else if (error instanceof SyntaxError && 'body' in error) {
    status = 400;
    message = 'Invalid JSON payload.';
  } else if (typeof error === 'object' && error !== null) {
    const appError = error as AppError;

    if (appError.code === 11000) {
      status = 409;
      message = 'A record with that value already exists.';
    } else if (appError.message === 'Not allowed by CORS') {
      status = 403;
      message = 'Origin is not allowed by CORS.';
    } else {
      status = typeof appError.status === 'number' ? appError.status : 500;

      if (status < 500 && appError.message) {
        message = appError.message;
      }
    }
  }

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({ message });
};
