import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const isProd = process.env.NODE_ENV === 'production';

for (const key of ['DATABASE_URL', 'JWT_SECRET', 'CSRF_SECRET']) {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  if (isProd && key !== 'DATABASE_URL' && (value.length < 32 || /change-me/i.test(value))) {
    throw new Error(`${key} must be a random string of at least 32 characters in production`);
  }
}
if (isProd && !process.env.CLIENT_URL) {
  throw new Error('Missing required environment variable: CLIENT_URL');
}

// One or more allowed browser origins, separated by commas. The first is the public address.
const clientOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

export const config = {
  isProd,
  port: Number(process.env.PORT || 4100),
  clientOrigins,
  siteUrl: clientOrigins[0],
  jwtSecret: process.env.JWT_SECRET,
  csrfSecret: process.env.CSRF_SECRET,
  cookieSecure: isProd || process.env.COOKIE_SECURE === 'true',
  // Number of reverse proxies in front of the app; needed for correct client IPs.
  trustProxy: Number(process.env.TRUST_PROXY ?? (isProd ? 1 : 0)),
  clientDist: path.resolve(__dirname, '../../client/dist'),
  maxUploadBytes: 5 * 1024 * 1024,
};
