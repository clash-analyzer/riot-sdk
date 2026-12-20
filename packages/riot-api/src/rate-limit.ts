/** A limit such as `100:120` = 100 requests per 120 seconds. */
export interface Limit {
  count: number;
  seconds: number;
}

/** Parses a Riot rate-limit header: `20:1,100:120`. */
export function parseLimits(header: string | null | undefined): Limit[] {
  if (!header) return [];
  const limits: Limit[] = [];
  for (const part of header.split(',')) {
    const [count, seconds] = part.trim().split(':').map(Number);
    if (Number.isFinite(count) && Number.isFinite(seconds) && count! > 0 && seconds! > 0) {
      limits.push({ count: count!, seconds: seconds! });
    }
  }
  return limits;
}

/** Sliding-window bucket: remembers when requests were sent and the limits learned from Riot. */
class Bucket {
  limits: Limit[] = [];
  private sent: number[] = [];

  /** Milliseconds to wait before another request fits in every window; 0 if it fits now. */
  waitMs(now: number): number {
    let wait = 0;
    const longest = Math.max(0, ...this.limits.map((l) => l.seconds * 1000));
    this.sent = this.sent.filter((t) => now - t < longest);
    for (const { count, seconds } of this.limits) {
      const windowMs = seconds * 1000;
      const inWindow = this.sent.filter((t) => now - t < windowMs);
      if (inWindow.length >= count) {
        // The request fits once the oldest request that counts leaves the window.
        const oldest = inWindow[inWindow.length - count]!;
        wait = Math.max(wait, oldest + windowMs - now);
      }
    }
    return wait;
  }

  record(now: number): void {
    this.sent.push(now);
  }
}

/**
 * Keeps requests inside the app limit (one bucket per host) and the method limit (one bucket per
 * host + endpoint). The limits are not hard-coded: they are learned from the response headers, so the
 * first request of a bucket goes out unthrottled.
 */
export class RateLimiter {
  private buckets = new Map<string, Bucket>();
  private blockedUntil = new Map<string, number>();

  private bucket(key: string): Bucket {
    let bucket = this.buckets.get(key);
    if (!bucket) this.buckets.set(key, (bucket = new Bucket()));
    return bucket;
  }

  /** Resolves when a request to `host`/`endpoint` may be sent, and counts it. */
  async acquire(host: string, endpoint: string): Promise<void> {
    const app = this.bucket(`app:${host}`);
    const method = this.bucket(`method:${host}:${endpoint}`);
    for (;;) {
      const now = Date.now();
      const blocked = (this.blockedUntil.get(host) ?? 0) - now;
      const wait = Math.max(app.waitMs(now), method.waitMs(now), blocked);
      if (wait <= 0) {
        // No `await` between the check and the reservation, so concurrent callers cannot both pass.
        app.record(now);
        method.record(now);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }

  /** Learns the limits Riot reports for this host and endpoint. */
  update(host: string, endpoint: string, headers: Headers): void {
    const app = parseLimits(headers.get('x-app-rate-limit'));
    if (app.length) this.bucket(`app:${host}`).limits = app;
    const method = parseLimits(headers.get('x-method-rate-limit'));
    if (method.length) this.bucket(`method:${host}:${endpoint}`).limits = method;
  }

  /** Holds back every request to `host` for `seconds`, e.g. after a 429 (`Retry-After`). */
  block(host: string, seconds: number): void {
    this.blockedUntil.set(
      host,
      Math.max(this.blockedUntil.get(host) ?? 0, Date.now() + seconds * 1000),
    );
  }
}
