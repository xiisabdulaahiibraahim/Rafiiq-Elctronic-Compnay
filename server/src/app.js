import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { errorHandler } from './middleware/errorHandler.js';
import { checkOrigin } from './middleware/csrf.js';
import { AppError } from './utils/errors.js';
import { serveMedia } from './services/mediaService.js';
import { sitePages } from './site.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import contactRoutes from './routes/contact.js';
import adminRoutes from './routes/admin/index.js';

const app = express();

app.set('trust proxy', config.trustProxy);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'img-src': ["'self'", 'data:', 'blob:'],
        'style-src': ["'self'", "'unsafe-inline'"],
        'font-src': ["'self'", 'data:'],
        'upgrade-insecure-requests': config.siteUrl.startsWith('https://') ? [] : null,
      },
    },
  })
);
app.use(cors({ origin: config.clientOrigins, credentials: true }));
app.use(cookieParser());

app.get('/uploads/:filename', serveMedia);

app.use('/api', checkOrigin, express.json({ limit: '200kb' }), (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use(['/api', '/uploads'], (_req, _res, next) => next(new AppError('Not found', 404, 'NOT_FOUND')));

if (config.isProd) app.use(sitePages());

app.use(errorHandler);

export default app;
