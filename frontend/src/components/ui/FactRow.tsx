import type { ReactNode } from 'react';
import styles from './FactRow.module.css';

/** A row of <Fact> tiles at the top of a screen. */
export function FactRow({ children }: { children: ReactNode }) {
  return <dl className={styles.row}>{children}</dl>;
}
