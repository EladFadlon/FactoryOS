import { useState } from 'react';
import { Panel } from '../../components/ui/Panel';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { pluralize } from '../../lib/format';
import { useFactory } from '../../state/factoryContext';
import { AgentFilter, type AgentChoice } from './AgentFilter';
import styles from './DecisionFeedScreen.module.css';
import { DecisionItem } from './DecisionItem';

/** Every decision the agents took, newest first, in plain language and with its reason. */
export function DecisionFeedScreen() {
  const { decisions } = useFactory();
  const [selectedAgent, setSelectedAgent] = useState<AgentChoice>('all');

  const shownDecisions =
    selectedAgent === 'all' ? decisions : decisions.filter((decision) => decision.agent === selectedAgent);

  return (
    <div className={styles.stack}>
      <ScreenHeader
        title="Decision feed"
        description="Every decision the agents took, newest first: what they did and why."
      />
      <AgentFilter decisions={decisions} selected={selectedAgent} onSelect={setSelectedAgent} />
      <Panel title="Decisions" aside={<span className={styles.count}>{pluralize(shownDecisions.length, 'decision')}</span>}>
        {shownDecisions.length > 0 ? (
          <ol className={styles.list}>
            {shownDecisions.map((decision) => (
              <DecisionItem key={decision.id} decision={decision} />
            ))}
          </ol>
        ) : (
          <p className={styles.empty}>This agent has not taken a decision yet.</p>
        )}
      </Panel>
    </div>
  );
}
