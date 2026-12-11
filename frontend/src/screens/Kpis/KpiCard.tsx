import { BaselineDelta } from '../../components/ui/BaselineDelta';
import styles from './KpiCard.module.css';

interface KpiCardProps {
  label: string;
  value: string;
  /** Change against the baseline run, in percent. */
  changePct: number;
  /** False for numbers where lower is better, such as the scrap rate. */
  higherIsBetter: boolean;
}

/** One headline number with its change against the baseline. */
export function KpiCard({ label, value, changePct, higherIsBetter }: KpiCardProps) {
  return (
    <div className={styles.card}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.body}>
        <span className={styles.value}>{value}</span>
        <BaselineDelta changePct={changePct} higherIsBetter={higherIsBetter} />
      </dd>
    </div>
  );
}
