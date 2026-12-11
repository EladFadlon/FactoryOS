import { SHIFT_MINUTES } from '../../lib/simTime';
import styles from './ShiftProgress.module.css';

/** A thin bar under the clock that fills up during the 8-hour shift. */
export function ShiftProgress({ minute }: { minute: number }) {
  const percent = Math.round((minute / SHIFT_MINUTES) * 100);
  const description = `${percent}% of the 8-hour shift has passed`;

  return (
    <span
      className={styles.track}
      role="progressbar"
      aria-label="Shift progress"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={description}
      title={description}
    >
      <span className={styles.fill} style={{ width: `${percent}%` }} />
    </span>
  );
}
