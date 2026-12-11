import { AGENT_LABELS } from '../../lib/format';
import type { AgentName, Decision } from '../../types';
import styles from './AgentFilter.module.css';

/** Which agent's decisions to show: one agent, or 'all'. */
export type AgentChoice = AgentName | 'all';

const CHOICES: AgentChoice[] = ['all', 'orders', 'planning', 'maintenance', 'procurement', 'supervisor'];

interface AgentFilterProps {
  decisions: Decision[];
  selected: AgentChoice;
  onSelect: (choice: AgentChoice) => void;
}

/** A row of toggle buttons, one per agent, each with the number of its decisions. */
export function AgentFilter({ decisions, selected, onSelect }: AgentFilterProps) {
  return (
    <div className={styles.filter} role="group" aria-label="Filter by agent">
      {CHOICES.map((choice) => {
        const count = choice === 'all' ? decisions.length : decisions.filter((decision) => decision.agent === choice).length;
        return (
          <button
            key={choice}
            type="button"
            className={choice === selected ? `${styles.choice} ${styles.selected}` : styles.choice}
            aria-pressed={choice === selected}
            onClick={() => {
              onSelect(choice);
            }}
          >
            {choice === 'all' ? 'All agents' : AGENT_LABELS[choice]}
            <span className={styles.count}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}
