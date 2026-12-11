import { AgentTag } from '../../components/ui/AgentTag';
import { formatSimTime } from '../../lib/simTime';
import type { Decision } from '../../types';
import styles from './LatestDecisions.module.css';

const SHOWN_DECISIONS = 4;

/** The newest agent decisions, so the manager sees reactions without leaving the Control room. */
export function LatestDecisions({ decisions }: { decisions: Decision[] }) {
  return (
    <ol className={styles.list}>
      {decisions.slice(0, SHOWN_DECISIONS).map((decision) => (
        // The key tells React which row is which, so only a NEW decision plays the arrival animation.
        <li key={decision.id} className={styles.row}>
          <div className={styles.meta}>
            <AgentTag agent={decision.agent} />
            <time className={styles.time}>{formatSimTime(decision.time)}</time>
          </div>
          <p>{decision.summary}</p>
        </li>
      ))}
    </ol>
  );
}
