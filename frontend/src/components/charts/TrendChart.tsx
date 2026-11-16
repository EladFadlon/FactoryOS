import { Area, AreaChart, CartesianGrid, ReferenceDot, Tooltip, XAxis, YAxis } from 'recharts';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { formatShiftMinute, SHIFT_MINUTES } from '../../lib/simTime';
import styles from './TrendChart.module.css';
import { TrendTooltip } from './TrendTooltip';

/** One point of a trend: a value at a moment of the shift. */
export interface TrendPoint {
  /** Minutes since the shift started. */
  minute: number;
  value: number;
}

interface TrendChartProps {
  title: string;
  /** What the numbers mean, in a few words. */
  caption: string;
  points: TrendPoint[];
  /** Highest value on the vertical axis. The axis always starts at 0. */
  maxValue: number;
  formatValue: (value: number) => string;
  /** 'smooth' for measurements, 'steps' for counts that jump from one number to the next. */
  shape: 'smooth' | 'steps';
}

/** The horizontal axis always shows the whole 8-hour shift, with a tick every 2 hours. */
const SHIFT_TICKS = [0, 120, 240, 360, 480];
const AXIS_TEXT = { fontSize: 11, fill: 'var(--color-text-muted)' };
const SERIES_COLOR = 'var(--color-chart-series)';
const SURFACE_COLOR = 'var(--color-surface)';

/**
 * A small line chart of one number during today's shift.
 * The same data is also rendered as a hidden table for screen readers.
 */
export function TrendChart({ title, caption, points, maxValue, formatValue, shape }: TrendChartProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const latest = points.at(-1);

  return (
    <figure className={styles.figure}>
      <figcaption className={styles.heading}>
        <span className={styles.title}>{title}</span>
        <span className={styles.caption}>{caption}</span>
      </figcaption>

      <AreaChart
        responsive
        className={styles.chart}
        data={points}
        margin={{ top: 10, right: 16, bottom: 0, left: 0 }}
      >
        <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
        <XAxis
          dataKey="minute"
          type="number"
          domain={[0, SHIFT_MINUTES]}
          ticks={SHIFT_TICKS}
          tickFormatter={formatShiftMinute}
          tick={AXIS_TEXT}
          tickLine={false}
          axisLine={{ stroke: 'var(--color-chart-grid)' }}
        />
        <YAxis
          domain={[0, maxValue]}
          ticks={[0, maxValue / 2, maxValue]}
          tickFormatter={formatValue}
          tick={AXIS_TEXT}
          tickLine={false}
          axisLine={false}
          width={44}
        />
        <Tooltip
          cursor={{ stroke: 'var(--color-border-strong)' }}
          isAnimationActive={false}
          content={({ active, payload, label }) => {
            const value = payload.at(0)?.value;
            return (
              <TrendTooltip
                active={active}
                valueText={typeof value === 'number' ? formatValue(value) : null}
                minute={typeof label === 'number' ? label : null}
              />
            );
          }}
        />
        <Area
          type={shape === 'smooth' ? 'monotone' : 'stepAfter'}
          dataKey="value"
          stroke={SERIES_COLOR}
          strokeWidth={2}
          fill={SERIES_COLOR}
          fillOpacity={0.1}
          dot={false}
          activeDot={{ r: 4, stroke: SURFACE_COLOR, strokeWidth: 2 }}
          isAnimationActive={!prefersReducedMotion}
          animationDuration={400}
        />
        {latest && (
          <ReferenceDot
            x={latest.minute}
            y={latest.value}
            r={4}
            fill={SERIES_COLOR}
            stroke={SURFACE_COLOR}
            strokeWidth={2}
            label={{
              value: formatValue(latest.value),
              position: 'right',
              offset: 8,
              fontSize: 12,
              fill: 'var(--color-text)',
            }}
          />
        )}
      </AreaChart>

      {/* A table ignores a forced size, so the hidden wrapper is a <div>. */}
      <div className="sr-only">
        <table>
          <caption>
            {title}: {caption}
          </caption>
          <thead>
            <tr>
              <th>Shift time</th>
              <th>{title}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.minute}>
                <td>{formatShiftMinute(point.minute)}</td>
                <td>{formatValue(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
