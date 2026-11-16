import styles from './SeriesTooltip.module.css';

/** One line of the tooltip: a series and its value at the hovered position. */
export interface TooltipRow {
  name: string;
  valueText: string;
  color: string;
}

interface SeriesTooltipProps {
  /** True while the pointer is over the chart. */
  active: boolean;
  /** What the pointer is over, e.g. "Day 3". */
  title: string;
  rows: TooltipRow[];
}

/** The box that follows the pointer on a chart with several series. Values first, names second. */
export function SeriesTooltip({ active, title, rows }: SeriesTooltipProps) {
  if (!active || rows.length === 0) return null;

  return (
    <div className={styles.tooltip}>
      <p className={styles.title}>{title}</p>
      {rows.map((row) => (
        <p key={row.name} className={styles.row}>
          <span className={styles.key} style={{ background: row.color }} aria-hidden="true" />
          <strong className={styles.value}>{row.valueText}</strong>
          <span className={styles.name}>{row.name}</span>
        </p>
      ))}
    </div>
  );
}
