import styles from './BrandMark.module.css';

/** The FactoryOS logo: a small chip with pins on four sides. */
export function BrandMark() {
  return (
    <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true">
      <path className={styles.pins} d="M11 3v26M16 3v26M21 3v26M3 11h26M3 16h26M3 21h26" />
      <rect className={styles.body} x="6" y="6" width="20" height="20" rx="3" />
      <rect className={styles.core} x="12" y="12" width="8" height="8" rx="1" />
    </svg>
  );
}
