import type { DailyKpi } from '../../types';

/** One day prepared for the two profit charts. */
export interface ProfitPoint {
  /** Text under the chart, e.g. "Day 3" or "Day 4 (so far)". */
  label: string;
  /** Profit of that day: with agents, and in the baseline run. */
  agents: number;
  baseline: number;
  /** Profit of all days up to and including this one. */
  agentsTotal: number;
  baselineTotal: number;
}

/** Turns the daily numbers into chart points and adds the running totals. */
export function buildProfitPoints(dailyKpis: DailyKpi[], today: number): ProfitPoint[] {
  let agentsTotal = 0;
  let baselineTotal = 0;
  return dailyKpis.map((kpi) => {
    agentsTotal += kpi.profitIls;
    baselineTotal += kpi.baselineProfitIls;
    return {
      label: kpi.day === today ? `Day ${kpi.day} (so far)` : `Day ${kpi.day}`,
      agents: kpi.profitIls,
      baseline: kpi.baselineProfitIls,
      agentsTotal,
      baselineTotal,
    };
  });
}

/** (108, 100) -> 8: how many percent `value` is above (or, when negative, below) `reference`. */
export function percentChange(value: number, reference: number): number {
  return Math.round((value / reference - 1) * 100);
}

/** Axis ticks from 0 up to the first multiple of `step` that covers `maxValue`. */
export function buildAxisTicks(maxValue: number, step: number): number[] {
  const tickCount = Math.ceil(maxValue / step) + 1;
  return Array.from({ length: tickCount }, (_, index) => index * step);
}
