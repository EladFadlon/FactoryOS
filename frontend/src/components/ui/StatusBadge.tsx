import styles from './StatusBadge.module.css';

/** The three meanings a status color can have, on every screen. */
export type Tone = 'good' | 'warning' | 'bad';

interface StatusBadgeProps {
  tone: Tone;
  label: string;
}

/** A colored dot with a word next to it. The word matters: color alone is not enough. */
export function StatusBadge({ tone, label }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {label}
    </span>
  );
}
