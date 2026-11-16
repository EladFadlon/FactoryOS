import styles from './BoardBackdrop.module.css';
import { MAIN_TRACE_Y, MOUNTING_HOLES, VIEW_HEIGHT, VIEW_WIDTH } from './lineLayout';

/** Id of the dot pattern, defined once in <defs> and used as the board's fill. */
const GRID_ID = 'board-grid';

/** The "circuit board" everything else is drawn on: surface, dot grid, screw holes, printed text. */
export function BoardBackdrop() {
  return (
    <g>
      <defs>
        <pattern id={GRID_ID} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle className={styles.gridDot} cx="8" cy="8" r="1" />
        </pattern>
      </defs>
      <rect className={styles.board} x={1} y={1} width={VIEW_WIDTH - 2} height={VIEW_HEIGHT - 2} rx={10} />
      <rect x={1} y={1} width={VIEW_WIDTH - 2} height={VIEW_HEIGHT - 2} rx={10} fill={`url(#${GRID_ID})`} />
      {MOUNTING_HOLES.map((hole) => (
        <g key={`${hole.x}-${hole.y}`}>
          <circle className={styles.holeRing} cx={hole.x} cy={hole.y} r={8} />
          <circle className={styles.hole} cx={hole.x} cy={hole.y} r={3.5} />
        </g>
      ))}
      <text className={styles.printed} x={10} y={MAIN_TRACE_Y - 14}>
        IN
      </text>
      <text className={styles.printed} x={VIEW_WIDTH - 10} y={MAIN_TRACE_Y - 14} textAnchor="end">
        OUT
      </text>
      <text className={styles.printed} x={VIEW_WIDTH - 48} y={VIEW_HEIGHT - 20} textAnchor="end">
        FACTORYOS · SMT LINE 01
      </text>
    </g>
  );
}
