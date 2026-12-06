import type { RequestHandler } from 'express';

const MAX_DEPTH = 10;

function isUnsafeKey(key: string): boolean {
  return (
    key.startsWith('$') ||
    key.includes('.') ||
    key === '__proto__' ||
    key === 'constructor' ||
    key === 'prototype'
  );
}

function stripUnsafeKeys(source: Record<string, unknown>, depth: number): void {
  if (depth > MAX_DEPTH) {
    return;
  }

  for (const key of Object.keys(source)) {
    if (isUnsafeKey(key)) {
      delete source[key];
      continue;
    }

    const value = source[key];

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item && typeof item === 'object') {
          stripUnsafeKeys(item as Record<string, unknown>, depth + 1);
        }
      });
    } else if (value && typeof value === 'object') {
      stripUnsafeKeys(value as Record<string, unknown>, depth + 1);
    }
  }
}

export const sanitizePayload: RequestHandler = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    stripUnsafeKeys(req.body as Record<string, unknown>, 0);
  }

  stripUnsafeKeys(req.query as Record<string, unknown>, 0);
  stripUnsafeKeys(req.params as Record<string, unknown>, 0);

  next();
};
