import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS_TEXT, GRID_COLOR } from '../../components/charts/chartStyle';
import { SeriesTooltip } from '../../components/charts/SeriesTooltip';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { formatIls, formatNumber } from '../../lib/format';
import { buildAxisTicks, type ProfitPoint } from './profitPoints';
import styles from './ProfitChart.module.css';
import { AGENTS_SERIES, BASELINE_SERIES } from './profitSeries';

const TICK_STEP_ILS = 2000;
/** Rounded top corners, square at the bottom where the bar stands on the axis. */
const BAR_CORNERS: [number, number, number, number] = [4, 4, 0, 0];

/** Profit of each day as two bars next to each other: with agents, and in the baseline run. */
export function DailyProfitChart({ points }: { points: ProfitPoint[] }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const highest = Math.max(0, ...points.map((point) => Math.max(point.agents, point.baseline)));
  const ticks = buildAxisTicks(highest, TICK_STEP_ILS);

  return (
    <BarChart
      responsive
      className={styles.chart}
      data={points}
      margin={{ top: 10, right: 8, bottom: 0, left: 0 }}
      barGap={2}
    >
      <CartesianGrid vertical={false} stroke={GRID_COLOR} />
      <XAxis dataKey="label" tick={AXIS_TEXT} tickLine={false} axisLine={{ stroke: GRID_COLOR }} />
      <YAxis
        domain={[0, ticks.at(-1) ?? TICK_STEP_ILS]}
        ticks={ticks}
        tickFormatter={formatNumber}
        tick={AXIS_TEXT}
        tickLine={false}
        axisLine={false}
        width={48}
      />
      <Tooltip
        cursor={{ fill: 'var(--color-surface-sunken)' }}
        isAnimationActive={false}
        content={({ active, payload, label }) => (
          <SeriesTooltip
            active={active}
            title={String(label)}
            rows={payload.map((entry) => ({
              name: String(entry.name),
              valueText: formatIls(Number(entry.value)),
              color: String(entry.color),
            }))}
          />
        )}
      />
      <Bar
        dataKey="agents"
        name={AGENTS_SERIES.label}
        fill={AGENTS_SERIES.color}
        maxBarSize={24}
        radius={BAR_CORNERS}
        isAnimationActive={!prefersReducedMotion}
      />
      <Bar
        dataKey="baseline"
        name={BASELINE_SERIES.label}
        fill={BASELINE_SERIES.color}
        maxBarSize={24}
        radius={BAR_CORNERS}
        isAnimationActive={!prefersReducedMotion}
      />
    </BarChart>
  );
}
