import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  const send = (status, error, code, extra) => res.status(status).json({ error, code, ...extra });

  if (err instanceof ZodError) {
    return send(400, err.issues[0].message, 'VALIDATION_ERROR', {
      details: err.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    });
  }
  if (err instanceof AppError) return send(err.status, err.message, err.code);
  if (err.name === 'MulterError') {
    return err.code === 'LIMIT_FILE_SIZE'
      ? send(400, 'Image must be 5 MB or smaller', 'UPLOAD_ERROR')
      : send(400, 'Upload failed. Choose one image and try again.', 'UPLOAD_ERROR');
  }
  // Prisma: record not found
  if (err.code === 'P2025') return send(404, 'This item no longer exists', 'NOT_FOUND');
  // Malformed or oversized request bodies, missing static files
  if (err.status >= 400 && err.status < 500) return send(err.status, 'Invalid request', 'BAD_REQUEST');

  console.error(err);
  return send(500, 'Something went wrong. Please try again.', 'SERVER_ERROR');
}
