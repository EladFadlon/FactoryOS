import type { ReactNode } from 'react';
import styles from './Panel.module.css';

interface PanelProps {
  title: string;
  /** Optional content at the right end of the title bar. */
  aside?: ReactNode;
  children: ReactNode;
}

/** A white box with a title bar: the basic container for content on every screen. */
export function Panel({ title, aside, children }: PanelProps) {
  return (
    <section className={styles.panel}>
      <header className={styles.titleBar}>
        <h2 className={styles.title}>{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}
