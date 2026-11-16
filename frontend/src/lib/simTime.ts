import type { SimTime } from '../types';

/** One simulated day is one 8-hour shift (see config/factory.yaml). */
export const SHIFT_MINUTES = 480;

/** Returns a new time that is `minutes` later. Rolls over to the next day. */
export function addMinutes(time: SimTime, minutes: number): SimTime {
  const total = time.minute + minutes;
  return {
    day: time.day + Math.floor(total / SHIFT_MINUTES),
    minute: total % SHIFT_MINUTES,
  };
}

/** 212 -> "03:32": hours and minutes since the shift started. */
export function formatShiftMinute(minute: number): string {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** "Day 4 · 03:32" */
export function formatSimTime(time: SimTime): string {
  return `Day ${time.day} · ${formatShiftMinute(time.minute)}`;
}
