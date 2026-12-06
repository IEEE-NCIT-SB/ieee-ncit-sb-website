type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const PRUNE_THRESHOLD = 1000;

function pruneExpired(now: number): void {
  for (const [k, entry] of buckets.entries()) {
    if (now >= entry.resetAt) {
      buckets.delete(k);
    }
  }
}

export function rateLimit(
  key: string,
  limit = 3,
  windowMs = 60_000,
): { ok: boolean; remaining: number; retryAfterMs: number } {
  const now = Date.now();
  if (buckets.size > PRUNE_THRESHOLD) {
    pruneExpired(now);
  }

  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterMs: 0 };
  }

  if (bucket.count >= limit) {
    return { ok: false, remaining: 0, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { ok: true, remaining: limit - bucket.count, retryAfterMs: 0 };
}
