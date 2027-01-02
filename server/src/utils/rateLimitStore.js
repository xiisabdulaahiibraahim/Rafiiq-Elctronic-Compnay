import { createHash } from 'crypto';
import { prisma } from './prisma.js';

/** Keeps the counters of express-rate-limit in PostgreSQL. Addresses are stored as hashes. */
export class DatabaseRateLimitStore {
  localKeys = false;

  constructor(name) {
    this.prefix = name;
  }

  init({ windowMs }) {
    this.windowMs = windowMs;
  }

  id(key) {
    return `${this.prefix}:${createHash('sha256').update(key).digest('hex')}`;
  }

  async increment(key) {
    const now = new Date();
    const resetAt = new Date(now.getTime() + this.windowMs);
    // One statement, so simultaneous requests are all counted.
    const [row] = await prisma.$queryRaw`
      INSERT INTO "rate_limits" ("key", "hits", "resetAt") VALUES (${this.id(key)}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "hits" = CASE WHEN "rate_limits"."resetAt" <= ${now} THEN 1 ELSE "rate_limits"."hits" + 1 END,
        "resetAt" = CASE WHEN "rate_limits"."resetAt" <= ${now} THEN EXCLUDED."resetAt" ELSE "rate_limits"."resetAt" END
      RETURNING "hits", "resetAt"`;
    if (row.hits === 1) await prisma.$executeRaw`DELETE FROM "rate_limits" WHERE "resetAt" <= ${now}`;
    return { totalHits: row.hits, resetTime: row.resetAt };
  }

  async decrement(key) {
    await prisma.$executeRaw`UPDATE "rate_limits" SET "hits" = "hits" - 1 WHERE "key" = ${this.id(key)} AND "hits" > 0`;
  }

  async resetKey(key) {
    await prisma.$executeRaw`DELETE FROM "rate_limits" WHERE "key" = ${this.id(key)}`;
  }
}
