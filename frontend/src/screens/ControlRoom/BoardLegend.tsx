import { STATION_STATE_LABELS } from '../../lib/format';
import type { StationState } from '../../types';
import styles from './BoardLegend.module.css';
import { LEGEND_POSITION } from './lineLayout';

const STATE_MEANINGS: Record<StationState, string> = {
  working: 'processing a board',
  waiting: 'healthy, nothing to do',
  down: 'broken or under repair',
};

const STATES: StationState[] = ['working', 'waiting', 'down'];
const ROW_HEIGHT = 22;

/** Explains the three station colors. Printed on the board, in its free bottom-left area. */
export function BoardLegend() {
  return (
    <g transform={`translate(${LEGEND_POSITION.x} ${LEGEND_POSITION.y})`}>
      <text className={styles.title}>STATION STATES</text>
      {STATES.map((state, index) => (
        <g key={state} transform={`translate(0 ${(index + 1) * ROW_HEIGHT})`}>
          <rect className={`${styles.swatch} ${styles[state]}`} y={-11} width={16} height={12} rx={2} />
          <text className={styles.row} x={26}>
            <tspan className={styles.name}>{STATION_STATE_LABELS[state]}</tspan>
            {` — ${STATE_MEANINGS[state]}`}
          </text>
        </g>
      ))}
    </g>
  );
}
