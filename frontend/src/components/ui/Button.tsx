import type { ReactNode } from 'react';
import styles from './Button.module.css';

interface ButtonProps {
  /** primary: the main action, filled blue. secondary: any other action, outlined. */
  variant: 'primary' | 'secondary';
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}

/** The standard push button of the dashboard. */
export function Button({ variant, onClick, disabled = false, children }: ButtonProps) {
  return (
    <button type="button" className={`${styles.button} ${styles[variant]}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
