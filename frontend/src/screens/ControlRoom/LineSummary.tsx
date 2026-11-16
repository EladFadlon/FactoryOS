import { pluralize } from '../../lib/format';
import type { Station } from '../../types';
import styles from './LineSummary.module.css';
import { countQueuedBoards, getDownStationIds, getLineStatus, type LineStatus } from './lineStatus';

const LINE_STATUS_LABELS: Record<LineStatus, string> = {
  running: 'Running',
  reduced: 'Reduced capacity',
  stopped: 'Stopped',
};

/** Three facts about the whole line, computed from the stations. Shown in the panel's title bar. */
export function LineSummary({ stations }: { stations: Station[] }) {
  const status = getLineStatus(stations);

  return (
    <ul className={styles.summary}>
      <li className={`${styles.status} ${styles[status]}`}>
        <span className={styles.dot} aria-hidden="true" />
        {LINE_STATUS_LABELS[status]}
      </li>
      <li>{pluralize(getDownStationIds(stations).length, 'station')} down</li>
      <li>{pluralize(countQueuedBoards(stations), 'board')} in queues</li>
    </ul>
  );
}
