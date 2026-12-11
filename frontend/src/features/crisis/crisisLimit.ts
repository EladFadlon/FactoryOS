/**
 * Client-side limit: at most 3 crises in any 10 minutes.
 * Later each crisis will cost real (free-tier) LLM calls, so the demo must not
 * be spammed. The trigger times are kept in localStorage, so reloading the
 * page does not reset the limit.
 */
export const CRISIS_LIMIT = 3;
export const CRISIS_WINDOW_MS = 10 * 60 * 1000;
const STORAGE_KEY = 'factoryos.crisisTimes';

export interface CrisisLimitStatus {
  allowed: boolean;
  /** Crises left in the current 10-minute window. */
  remaining: number;
  /** When not allowed: milliseconds until the next crisis is allowed. Otherwise 0. */
  retryInMs: number;
}

/** Pure rule: given the times of past crises (ms) and the time now, may we trigger another? */
export function checkCrisisLimit(triggerTimesMs: number[], nowMs: number): CrisisLimitStatus {
  const recent = triggerTimesMs.filter((time) => nowMs - time < CRISIS_WINDOW_MS);
  const remaining = Math.max(0, CRISIS_LIMIT - recent.length);
  if (remaining > 0) {
    return { allowed: true, remaining, retryInMs: 0 };
  }
  const oldestRecent = Math.min(...recent);
  return { allowed: false, remaining: 0, retryInMs: oldestRecent + CRISIS_WINDOW_MS - nowMs };
}

function readTriggerTimes(): number[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((item): item is number => typeof item === 'number')
      : [];
  } catch {
    return []; // storage blocked or holding bad data: behave as if no crisis was triggered
  }
}

export function readCrisisLimit(nowMs: number): CrisisLimitStatus {
  return checkCrisisLimit(readTriggerTimes(), nowMs);
}

/** Remembers that a crisis was triggered at `nowMs`. Old entries are dropped. */
export function recordCrisis(nowMs: number): void {
  const recent = readTriggerTimes().filter((time) => nowMs - time < CRISIS_WINDOW_MS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...recent, nowMs]));
  } catch {
    // Storage blocked: the limit then only lasts until the page is reloaded. Acceptable for a demo.
  }
}

/** "about 4 min" style text for the friendly limit message. */
export function formatRetryTime(retryInMs: number): string {
  const minutes = Math.ceil(retryInMs / 60_000);
  return minutes <= 1 ? 'about a minute' : `about ${minutes} minutes`;
}
