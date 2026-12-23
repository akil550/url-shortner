import Redis from "ioredis";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const LIMIT = 10;
const WINDOW_MS = 60 * 60 * 1000;
const redis = process.env.REDIS_URL ? new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 1 }) : null;

export async function rateLimit(key: string): Promise<{ allowed: boolean; remaining: number }> {
  if (redis) {
    const redisKey = `rate-limit:${key}`;
    const count = await redis.incr(redisKey);
    if (count === 1) await redis.expire(redisKey, Math.ceil(WINDOW_MS / 1000));
    return { allowed: count <= LIMIT, remaining: Math.max(0, LIMIT - count) };
  }

  // Local development fallback when REDIS_URL is not configured.
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: LIMIT - 1 };
  }
  if (existing.count >= LIMIT) return { allowed: false, remaining: 0 };
  existing.count += 1;
  return { allowed: true, remaining: LIMIT - existing.count };
}
