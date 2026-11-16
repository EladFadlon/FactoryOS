import { formatShiftMinute } from '../../lib/simTime';
import styles from './TrendTooltip.module.css';

interface TrendTooltipProps {
  /** True while the pointer is over the chart. */
  active: boolean;
  /** The value under the pointer, already formatted. Null when there is none. */
  valueText: string | null;
  /** Minutes since the shift started, under the pointer. */
  minute: number | null;
}

/** The small box that follows the pointer on a chart: the value first, then the time. */
export function TrendTooltip({ active, valueText, minute }: TrendTooltipProps) {
  if (!active || valueText === null || minute === null) return null;

  return (
    <div className={styles.tooltip}>
      <strong className={styles.value}>{valueText}</strong>
      <span className={styles.time}>at {formatShiftMinute(minute)}</span>
    </div>
  );
}
