import styles from './ScreenHeader.module.css';

interface ScreenHeaderProps {
  title: string;
  description: string;
}

/** The title and one-line explanation at the top of every screen. */
export function ScreenHeader({ title, description }: ScreenHeaderProps) {
  return (
    <div className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
    </div>
  );
}
