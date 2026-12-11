import { CartesianGrid, Line, LineChart, ReferenceDot, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS_TEXT, GRID_COLOR, POINT_LABEL_TEXT, SURFACE_COLOR } from '../../components/charts/chartStyle';
import { SeriesTooltip } from '../../components/charts/SeriesTooltip';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { formatIls } from '../../lib/format';
import { buildAxisTicks, type ProfitPoint } from './profitPoints';
import styles from './ProfitChart.module.css';
import { AGENTS_SERIES, BASELINE_SERIES } from './profitSeries';

const TICK_STEP_ILS = 10_000;

/** 20000 -> "20K": short labels for an axis that goes above 10,000. */
function formatThousands(value: number): string {
  return value === 0 ? '0' : `${value / 1000}K`;
}

/** Profit added up since Day 1 as two lines: with agents, and in the baseline run. */
export function CumulativeProfitChart({ points }: { points: ProfitPoint[] }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const latest = points.at(-1);
  const highest = Math.max(0, latest?.agentsTotal ?? 0, latest?.baselineTotal ?? 0);
  const ticks = buildAxisTicks(highest, TICK_STEP_ILS);

  return (
    <LineChart responsive className={styles.chart} data={points} margin={{ top: 10, right: 64, bottom: 0, left: 0 }}>
      <CartesianGrid vertical={false} stroke={GRID_COLOR} />
      <XAxis
        dataKey="label"
        tick={AXIS_TEXT}
        tickLine={false}
        axisLine={{ stroke: GRID_COLOR }}
        padding={{ left: 16, right: 0 }}
      />
      <YAxis
        domain={[0, ticks.at(-1) ?? TICK_STEP_ILS]}
        ticks={ticks}
        tickFormatter={formatThousands}
        tick={AXIS_TEXT}
        tickLine={false}
        axisLine={false}
        width={40}
      />
      <Tooltip
        cursor={{ stroke: 'var(--color-border-strong)' }}
        isAnimationActive={false}
        content={({ active, payload, label }) => (
          <SeriesTooltip
            active={active}
            title={`Since Day 1, up to ${String(label)}`}
            rows={payload.map((entry) => ({
              name: String(entry.name),
              valueText: formatIls(Number(entry.value)),
              color: String(entry.color),
            }))}
          />
        )}
      />
      <Line
        dataKey="baselineTotal"
        name={BASELINE_SERIES.label}
        stroke={BASELINE_SERIES.color}
        strokeWidth={2}
        dot={false}
        activeDot={{ r: 4, stroke: SURFACE_COLOR, strokeWidth: 2 }}
        isAnimationActive={!prefersReducedMotion}
      />
      <Line
        dataKey="agentsTotal"
        name={AGENTS_SERIES.label}
        stroke={AGENTS_SERIES.color}
        strokeWidth={2}
        dot={false}
        activeDot={{ r: 4, stroke: SURFACE_COLOR, strokeWidth: 2 }}
        isAnimationActive={!prefersReducedMotion}
      />
      {latest && (
        <>
          <ReferenceDot
            x={latest.label}
            y={latest.baselineTotal}
            r={4}
            fill={BASELINE_SERIES.color}
            stroke={SURFACE_COLOR}
            strokeWidth={2}
            label={{ value: formatIls(latest.baselineTotal), position: 'bottom', offset: 8, ...POINT_LABEL_TEXT }}
          />
          <ReferenceDot
            x={latest.label}
            y={latest.agentsTotal}
            r={4}
            fill={AGENTS_SERIES.color}
            stroke={SURFACE_COLOR}
            strokeWidth={2}
            label={{ value: formatIls(latest.agentsTotal), position: 'top', offset: 8, ...POINT_LABEL_TEXT }}
          />
        </>
      )}
    </LineChart>
  );
}
