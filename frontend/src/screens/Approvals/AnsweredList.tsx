import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatIls, PURCHASE_STATUS_LABELS, PURCHASE_STATUS_TONES } from '../../lib/format';
import type { Purchase } from '../../types';
import styles from './AnsweredList.module.css';

/** The purchases the manager answered since opening this screen, so an answer does not just vanish. */
export function AnsweredList({ purchases }: { purchases: Purchase[] }) {
  return (
    <ul className={styles.list}>
      {purchases.map((purchase) => (
        <li key={purchase.id} className={styles.row}>
          <span className={styles.id}>{purchase.id}</span>
          <span className={styles.amount}>{formatIls(purchase.costIls)}</span>
          <StatusBadge
            tone={PURCHASE_STATUS_TONES[purchase.status]}
            label={purchase.status === 'in_transit' ? 'Approved' : PURCHASE_STATUS_LABELS[purchase.status]}
          />
        </li>
      ))}
    </ul>
  );
}
