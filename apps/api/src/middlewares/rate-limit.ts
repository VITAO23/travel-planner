import { rateLimit, type Store } from 'express-rate-limit';
import { db } from '../config/database.js';
import { env } from '../config/env.js';
class PostgresStore implements Store {
  private windowMs = 60000;
  constructor(public prefix: string) {}
  init(options: { windowMs: number }) {
    this.windowMs = options.windowMs;
  }
  async increment(key: string) {
    const now = new Date();
    const resetAt = new Date(now.getTime() + this.windowMs);
    const rows = await db.$queryRaw<
      { hits: number; resetAt: Date }[]
    >`INSERT INTO "RateLimit" ("key","hits","resetAt") VALUES (${this.prefix + key},1,${resetAt}) ON CONFLICT ("key") DO UPDATE SET "hits"=CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."hits"+1 END,"resetAt"=CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END RETURNING "hits","resetAt"`;
    return { totalHits: rows[0].hits, resetTime: rows[0].resetAt };
  }
  async decrement(key: string) {
    await db.rateLimit.updateMany({
      where: { key: this.prefix + key, hits: { gt: 0 } },
      data: { hits: { decrement: 1 } },
    });
  }
  async resetKey(key: string) {
    await db.rateLimit.deleteMany({ where: { key: this.prefix + key } });
  }
}
export const limiter = (prefix: string, limit: number, windowMs: number) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    store: env.NODE_ENV === 'test' ? undefined : new PostgresStore(prefix),
    message: { message: 'Muitas tentativas. Aguarde alguns minutos.' },
  });
