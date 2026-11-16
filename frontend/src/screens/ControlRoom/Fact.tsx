import styles from './Fact.module.css';

interface FactProps {
  label: string;
  value: string;
}

/** One labelled number in the station inspector. Must be placed inside a <dl>. */
export function Fact({ label, value }: FactProps) {
  return (
    <div className={styles.fact}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>{value}</dd>
    </div>
  );
}
