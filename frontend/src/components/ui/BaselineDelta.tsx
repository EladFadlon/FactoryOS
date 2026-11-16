import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatSignedPct } from '../../lib/format';
import styles from './BaselineDelta.module.css';

interface BaselineDeltaProps {
  /** Change against the baseline run, in percent. */
  changePct: number;
  /** False for numbers where lower is better, such as the scrap rate. */
  higherIsBetter: boolean;
}

/** "+12% vs baseline": green when the agents beat the rule-based baseline, red when not. */
export function BaselineDelta({ changePct, higherIsBetter }: BaselineDeltaProps) {
  const isUp = changePct >= 0;
  const isGood = isUp === higherIsBetter;
  const Arrow = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={styles.delta}
      title="Compared with the same seeded run using simple rule-based policies"
    >
      <span className={isGood ? styles.good : styles.bad}>
        <Arrow className={styles.arrow} aria-hidden="true" />
        {formatSignedPct(changePct)}
      </span>
      <span className={styles.caption}>vs baseline</span>
    </span>
  );
}
