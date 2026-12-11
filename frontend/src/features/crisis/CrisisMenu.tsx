import type { CrisisKind } from '../../types';
import { CRISIS_LIMIT, formatRetryTime, type CrisisLimitStatus } from './crisisLimit';
import styles from './CrisisMenu.module.css';
import { CRISIS_OPTIONS } from './crisisOptions';

interface CrisisMenuProps {
  limit: CrisisLimitStatus;
  onSelect: (kind: CrisisKind) => void;
}

/** The popup list of crises, with the remaining count or the "slow down" message. */
export function CrisisMenu({ limit, onSelect }: CrisisMenuProps) {
  return (
    <div className={styles.menu} role="menu" aria-label="Choose a crisis">
      {CRISIS_OPTIONS.map((option) => (
        <button
          key={option.kind}
          type="button"
          role="menuitem"
          className={styles.option}
          disabled={!limit.allowed}
          onClick={() => {
            onSelect(option.kind);
          }}
        >
          <span className={styles.optionLabel}>{option.label}</span>
          <span className={styles.optionDescription}>{option.description}</span>
        </button>
      ))}
      {limit.allowed ? (
        <p className={styles.footer}>
          {limit.remaining} of {CRISIS_LIMIT} left in this 10-minute window
        </p>
      ) : (
        <p className={`${styles.footer} ${styles.limitReached}`} role="status">
          That was {CRISIS_LIMIT} crises in 10 minutes — the factory needs a moment to recover. You
          can trigger the next one in {formatRetryTime(limit.retryInMs)}.
        </p>
      )}
    </div>
  );
}
