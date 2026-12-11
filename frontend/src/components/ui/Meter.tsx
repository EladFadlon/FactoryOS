import styles from './Meter.module.css';
import type { Tone } from './StatusBadge';

interface MeterProps {
  /** How full the bar is, from 0 (empty) to 1 (full). Values outside are clamped. */
  fraction: number;
  /** Bar color: the blue accent for neutral progress, or a status color. */
  tone: Tone | 'accent';
  /** Optional thin mark on the bar, from 0 to 1, e.g. where the reorder point is. */
  markerFraction?: number;
  /** What the bar shows, for screen readers, e.g. "96 of 120 boards done". */
  label: string;
}

/** A thin horizontal bar that shows one amount against a limit. */
export function Meter({ fraction, tone, markerFraction, label }: MeterProps) {
  const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100);

  return (
    <span className={`${styles.track} ${styles[tone]}`} role="img" aria-label={label}>
      <span className={styles.fill} style={{ width: `${percent}%` }} />
      {markerFraction !== undefined && (
        <span className={styles.marker} style={{ left: `${markerFraction * 100}%` }} />
      )}
    </span>
  );
}
