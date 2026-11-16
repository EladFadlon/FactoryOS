import { useState } from 'react';
import { Panel } from '../../components/ui/Panel';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { useViewOnly } from '../../hooks/useViewOnly';
import { APPROVAL_THRESHOLD_ILS } from '../../lib/factoryRules';
import { formatIls } from '../../lib/format';
import { useFactory } from '../../state/factoryContext';
import type { ApprovalAnswer } from '../../types';
import { AnsweredList } from './AnsweredList';
import { ApprovalCard } from './ApprovalCard';
import styles from './ApprovalsScreen.module.css';

/** Purchases above the approval limit that wait for the manager's yes or no. */
export function ApprovalsScreen() {
  const { purchases, clock, answerApproval } = useFactory();
  const isViewOnly = useViewOnly();
  // Ids of the purchases answered since this screen was opened, newest first.
  const [answeredIds, setAnsweredIds] = useState<string[]>([]);
  // Id of the purchase whose answer is being sent right now, or null.
  const [sendingId, setSendingId] = useState<string | null>(null);

  const waiting = purchases.filter((purchase) => purchase.status === 'awaiting_approval');
  const answered = answeredIds.flatMap((id) => purchases.filter((purchase) => purchase.id === id));

  async function handleAnswer(purchaseId: string, answer: ApprovalAnswer) {
    setSendingId(purchaseId);
    try {
      await answerApproval(purchaseId, answer);
      setAnsweredIds((ids) => [purchaseId, ...ids]);
    } finally {
      setSendingId(null);
    }
  }

  return (
    <div className={styles.stack}>
      <ScreenHeader
        title="Approvals"
        description={`Purchases above ${formatIls(APPROVAL_THRESHOLD_ILS)} wait here for the manager. The agents cannot place them alone.`}
      />
      {isViewOnly && <p className={styles.viewOnlyNote}>View-only mode: you can read the requests but not answer them.</p>}

      {waiting.length === 0 && (
        <p className={styles.empty}>Nothing is waiting for you. New requests appear here by themselves.</p>
      )}
      {waiting.map((purchase) => (
        <ApprovalCard
          key={purchase.id}
          purchase={purchase}
          today={clock.now.day}
          canAnswer={!isViewOnly}
          isSending={sendingId === purchase.id}
          onAnswer={(answer) => {
            void handleAnswer(purchase.id, answer);
          }}
        />
      ))}

      {answered.length > 0 && (
        <Panel title="Answered just now">
          <AnsweredList purchases={answered} />
        </Panel>
      )}
    </div>
  );
}
