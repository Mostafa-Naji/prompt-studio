// Simple in-memory fixed-window rate limiter.
//
// NOTE: This works per server process/instance. On a single long-running
// Node server (e.g. Docker, a VM, `next start`) this protects that instance.
// On multi-instance serverless platforms (e.g. Vercel with multiple regions
// or concurrent lambdas) each instance has its own counter, so this is a
// best-effort, defense-in-depth layer — pair it with a shared store like
// Redis/Upstash for strict global limits if you need them.

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000;
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX) || 8;

const buckets = new Map();

// Periodically clean up stale buckets so memory doesn't grow forever.
let lastSweep = Date.now();
function sweep() {
  const now = Date.now();
  if (now - lastSweep < WINDOW_MS) return;
  lastSweep = now;
  for (const [key, bucket] of buckets.entries()) {
    if (now - bucket.windowStart > WINDOW_MS) {
      buckets.delete(key);
    }
  }
}

/**
 * Returns { allowed: boolean, retryAfterMs: number }
 */
export function checkRateLimit(key) {
  sweep();
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart > WINDOW_MS) {
    buckets.set(key, { windowStart: now, count: 1 });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (bucket.count < MAX_REQUESTS) {
    bucket.count += 1;
    return { allowed: true, retryAfterMs: 0 };
  }

  const retryAfterMs = WINDOW_MS - (now - bucket.windowStart);
  return { allowed: false, retryAfterMs: Math.max(retryAfterMs, 0) };
}

export function getClientKey(request) {
  // Self-hosted deployments share a single quota unless a trusted proxy
  // strips and replaces the forwarded address.
  if (process.env.TRUST_PROXY !== "true") return "shared";
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  return address && address.length <= 64 ? address : "shared";
}
