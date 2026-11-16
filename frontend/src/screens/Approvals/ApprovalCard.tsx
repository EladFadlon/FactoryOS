import { Button } from '../../components/ui/Button';
import { APPROVAL_THRESHOLD_ILS } from '../../lib/factoryRules';
import { formatIls, formatNumber, MATERIAL_LABELS, SUPPLIER_LABELS } from '../../lib/format';
import { describeDayFromToday } from '../../lib/simTime';
import type { ApprovalAnswer, Purchase } from '../../types';
import styles from './ApprovalCard.module.css';

interface ApprovalCardProps {
  purchase: Purchase;
  /** The current simulated day, to say how far away the delivery is. */
  today: number;
  /** False in view-only mode: the Approve / Reject buttons are then not drawn at all. */
  canAnswer: boolean;
  /** True while the answer is on its way to the server: the buttons are disabled. */
  isSending: boolean;
  onAnswer: (answer: ApprovalAnswer) => void;
}

/** One purchase that waits for the manager, with everything needed to decide. */
export function ApprovalCard({ purchase, today, canAnswer, isSending, onAnswer }: ApprovalCardProps) {
  const materialLabel = MATERIAL_LABELS[purchase.materialId] ?? purchase.materialId;

  return (
    <article className={styles.card} aria-label={`Purchase ${purchase.id}`}>
      <header className={styles.header}>
        <div>
          <p className={styles.id}>{purchase.id}</p>
          <h2 className={styles.title}>
            {formatNumber(purchase.quantity)} × {materialLabel}
          </h2>
        </div>
        <div className={styles.cost}>
          <p className={styles.amount}>{formatIls(purchase.costIls)}</p>
          <p className={styles.overLimit}>
            {formatIls(purchase.costIls - APPROVAL_THRESHOLD_ILS)} above the limit
          </p>
        </div>
      </header>

      <dl className={styles.details}>
        <div>
          <dt>Supplier</dt>
          <dd>
            <span className={styles.mono}>{purchase.supplierId}</span>
            <span className={styles.secondary}>{SUPPLIER_LABELS[purchase.supplierId]}</span>
          </dd>
        </div>
        <div>
          <dt>Arrives if approved</dt>
          <dd>
            Day {purchase.arrivalDay}
            <span className={styles.secondary}>{describeDayFromToday(purchase.arrivalDay, today)}</span>
          </dd>
        </div>
        <div className={styles.reason}>
          <dt>Why Procurement asks for it</dt>
          <dd>{purchase.reason}</dd>
        </div>
      </dl>

      {canAnswer && (
        <footer className={styles.actions}>
          <Button
            variant="primary"
            disabled={isSending}
            onClick={() => {
              onAnswer('approve');
            }}
          >
            Approve
          </Button>
          <Button
            variant="secondary"
            disabled={isSending}
            onClick={() => {
              onAnswer('reject');
            }}
          >
            Reject
          </Button>
        </footer>
      )}
    </article>
  );
}
