import { describe, expect, it } from 'vitest';
import { buildAxisTicks, buildProfitPoints, percentChange } from './profitPoints';

describe('buildProfitPoints', () => {
  it('adds running totals and marks today as "so far"', () => {
    const points = buildProfitPoints(
      [
        { day: 1, profitIls: 100, baselineProfitIls: 80 },
        { day: 2, profitIls: 50, baselineProfitIls: 60 },
      ],
      2,
    );

    expect(points).toEqual([
      { label: 'Day 1', agents: 100, baseline: 80, agentsTotal: 100, baselineTotal: 80 },
      { label: 'Day 2 (so far)', agents: 50, baseline: 60, agentsTotal: 150, baselineTotal: 140 },
    ]);
  });
});

describe('percentChange', () => {
  it('rounds to whole percent and can be negative', () => {
    expect(percentChange(108, 100)).toBe(8);
    expect(percentChange(80, 100)).toBe(-20);
  });
});

describe('buildAxisTicks', () => {
  it('covers the highest value with one more tick', () => {
    expect(buildAxisTicks(6900, 2000)).toEqual([0, 2000, 4000, 6000, 8000]);
    expect(buildAxisTicks(0, 2000)).toEqual([0]);
  });
});
