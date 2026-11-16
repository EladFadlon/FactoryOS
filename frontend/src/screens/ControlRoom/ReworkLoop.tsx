import { REWORK_LOOP } from './lineLayout';
import styles from './ReworkLoop.module.css';
import trace from './trace.module.css';

/** The two short conveyors between aoi-1 and rework-1: failed boards down, repaired boards back up. */
export function ReworkLoop() {
  const { toRework, fromRework } = REWORK_LOOP;
  return (
    <g>
      <path className={trace.edge} d={toRework.path} />
      <path className={trace.belt} d={toRework.path} />
      <polygon className={styles.arrow} points={toRework.arrow} />
      <text className={styles.label} x={toRework.label.x} y={toRework.label.y} textAnchor="end">
        failed
      </text>
      <path className={trace.edge} d={fromRework.path} />
      <path className={trace.belt} d={fromRework.path} />
      <polygon className={styles.arrow} points={fromRework.arrow} />
      <text className={styles.label} x={fromRework.label.x} y={fromRework.label.y}>
        repaired
      </text>
    </g>
  );
}
