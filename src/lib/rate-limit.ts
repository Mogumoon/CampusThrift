import "server-only";

// shortcut: in-memory per process, reset on restart; ganti ke Redis/DB kalau jalan multi-instance.
const WINDOW_MS = 15 * 60 * 1000;
const LIMIT = 5;
const MAX_KEYS = 2000;

const attempts = new Map<string, number[]>();

function recent(key: string) {
  const now = Date.now();
  const list = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  attempts.set(key, list);
  return list;
}

export function isRateLimited(key: string) {
  return recent(key).length >= LIMIT;
}

export function recordFailedAttempt(key: string) {
  const list = recent(key);
  list.push(Date.now());
  if (attempts.size > MAX_KEYS) {
    for (const [entry, times] of attempts) {
      if (times.length === 0) attempts.delete(entry);
    }
  }
}

export function clearAttempts(key: string) {
  attempts.delete(key);
}
