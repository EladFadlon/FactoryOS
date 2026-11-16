import type { ReactNode } from 'react';
import styles from './Readout.module.css';

interface ReadoutProps {
  label: string;
  value: string;
  /** Optional small extra next to the value, e.g. a change against the baseline. */
  children?: ReactNode;
  /** Optional thin element under the value, e.g. a progress bar. */
  footer?: ReactNode;
}

/** One "instrument" in the header: a small label, a big number, and an optional extra. */
export function Readout({ label, value, children, footer }: ReadoutProps) {
  return (
    <div className={styles.readout}>
      <span className={styles.label}>{label}</span>
      <div className={styles.row}>
        <span className={styles.value}>{value}</span>
        {children}
      </div>
      {footer}
    </div>
  );
}
