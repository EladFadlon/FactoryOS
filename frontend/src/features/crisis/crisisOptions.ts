import type { CrisisKind } from '../../types';

export interface CrisisOption {
  kind: CrisisKind;
  label: string;
  /** Shown in the menu, before the user chooses. */
  description: string;
  /** Shown after the crisis was triggered: where to look. */
  triggeredMessage: string;
}

export const CRISIS_OPTIONS: CrisisOption[] = [
  {
    kind: 'chip_shortage',
    label: 'Chip shortage',
    description: 'The cheap supplier cuts its chip deliveries by 70%.',
    triggeredMessage: 'Chip shortage triggered. See how Procurement reacts in the Decision feed.',
  },
  {
    kind: 'oven_failure',
    label: 'Oven failure',
    description: 'The reflow oven breaks down and the line stops.',
    triggeredMessage: 'Oven failure triggered. reflow-1 is down — watch the Control room.',
  },
  {
    kind: 'rush_order',
    label: 'Rush order',
    description: 'A customer orders 400 dev boards, due in 3 days.',
    triggeredMessage: 'Rush order triggered. Queues are growing at the pick & place machines.',
  },
];
