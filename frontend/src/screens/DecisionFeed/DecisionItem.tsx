import { AgentTag } from '../../components/ui/AgentTag';
import { formatSimTime } from '../../lib/simTime';
import type { Decision } from '../../types';
import styles from './DecisionItem.module.css';

/** One decision in the feed: when, who, what, and why. */
export function DecisionItem({ decision }: { decision: Decision }) {
  return (
    <li className={styles.item}>
      <div className={styles.meta}>
        <time className={styles.time}>{formatSimTime(decision.time)}</time>
        <AgentTag agent={decision.agent} />
      </div>
      <div>
        <p className={styles.summary}>{decision.summary}</p>
        <p className={styles.reason}>
          <span className={styles.reasonLabel}>Why</span>
          {decision.reason}
        </p>
      </div>
    </li>
  );
}
