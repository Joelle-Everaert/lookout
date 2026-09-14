const WINDOW_MS = 60 * 60 * 1000;
/** Exported for the reading panel's copy, so the number it shows is the real one. */
export const MAX_CALLS = 60;
/** Past this many tracked addresses, expired windows are swept out. */
const SWEEP_AT = 10_000;

const windows = new Map<string, { count: number; resetAt: number }>();

export type RateLimit = { ok: true } | { ok: false; retryAfterSeconds: number };

/**
 * Counts one call for `key` (a client IP) in a fixed one hour window.
 *
 * ponytail: in memory, so each server instance counts on its own and a cold
 * start forgets. Enough to keep a leaked URL from draining the free tier; move
 * it to a shared store if the limit ever has to be exact.
 */
export function takeCall(key: string, now: number = Date.now()): RateLimit {
  if (windows.size > SWEEP_AT) {
    for (const [tracked, window] of windows) {
      if (window.resetAt <= now) windows.delete(tracked);
    }
  }

  const window = windows.get(key);
  if (!window || window.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true };
  }
  if (window.count >= MAX_CALLS) {
    return { ok: false, retryAfterSeconds: Math.ceil((window.resetAt - now) / 1000) };
  }
  window.count += 1;
  return { ok: true };
}
