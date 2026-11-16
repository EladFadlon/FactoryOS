import { describe, expect, it } from 'vitest';
import {
  checkCrisisLimit,
  CRISIS_LIMIT,
  CRISIS_WINDOW_MS,
  formatRetryTime,
  readCrisisLimit,
  recordCrisis,
} from './crisisLimit';

const MINUTE_MS = 60_000;
const NOW = 1_000_000_000;

describe('checkCrisisLimit', () => {
  it('allows the first crisis and reports how many are left', () => {
    expect(checkCrisisLimit([], NOW)).toEqual({ allowed: true, remaining: CRISIS_LIMIT, retryInMs: 0 });
  });

  it('blocks the 4th crisis inside 10 minutes and says when to retry', () => {
    const times = [NOW - 9 * MINUTE_MS, NOW - 5 * MINUTE_MS, NOW - 1 * MINUTE_MS];

    const status = checkCrisisLimit(times, NOW);

    expect(status.allowed).toBe(false);
    expect(status.remaining).toBe(0);
    // The oldest crisis was 9 minutes ago, so one slot frees up in 1 minute.
    expect(status.retryInMs).toBe(1 * MINUTE_MS);
  });

  it('forgets crises older than 10 minutes', () => {
    const times = [NOW - CRISIS_WINDOW_MS, NOW - 5 * MINUTE_MS, NOW - 1 * MINUTE_MS];

    expect(checkCrisisLimit(times, NOW)).toEqual({ allowed: true, remaining: 1, retryInMs: 0 });
  });
});

describe('crisis limit storage', () => {
  it('remembers recorded crises between calls', () => {
    recordCrisis(NOW);
    recordCrisis(NOW + 1);
    expect(readCrisisLimit(NOW + 2).remaining).toBe(1);

    recordCrisis(NOW + 2);
    expect(readCrisisLimit(NOW + 3).allowed).toBe(false);
    expect(readCrisisLimit(NOW + CRISIS_WINDOW_MS + 3).allowed).toBe(true);
  });

  it('treats broken stored data as "no crisis yet"', () => {
    window.localStorage.setItem('factoryos.crisisTimes', 'not json');

    expect(readCrisisLimit(NOW).remaining).toBe(CRISIS_LIMIT);
  });
});

describe('formatRetryTime', () => {
  it('rounds up to whole minutes', () => {
    expect(formatRetryTime(20_000)).toBe('about a minute');
    expect(formatRetryTime(3.2 * MINUTE_MS)).toBe('about 4 minutes');
  });
});
