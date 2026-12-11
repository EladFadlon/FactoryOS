import styles from './ChartLegend.module.css';

export interface LegendItem {
  label: string;
  color: string;
}

/** Says which color is which series. Needed whenever a chart shows more than one series. */
export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className={styles.legend}>
      {items.map((item) => (
        <li key={item.label} className={styles.item}>
          <span className={styles.swatch} style={{ background: item.color }} aria-hidden="true" />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
