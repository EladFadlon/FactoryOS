import { AGENT_LABELS } from '../../lib/format';
import type { AgentName } from '../../types';
import styles from './AgentTag.module.css';

/** A small dark label with the name of the agent that took a decision. */
export function AgentTag({ agent }: { agent: AgentName }) {
  return <span className={styles.tag}>{AGENT_LABELS[agent]}</span>;
}
