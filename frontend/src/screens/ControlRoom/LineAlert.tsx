import { TriangleAlert } from 'lucide-react';
import type { Station } from '../../types';
import styles from './LineAlert.module.css';
import { getDownStationIds, getLineStatus } from './lineStatus';

/** A warning strip above the line. Shown only while the line is stopped or slowed down. */
export function LineAlert({ stations }: { stations: Station[] }) {
  const status = getLineStatus(stations);
  if (status === 'running') return null;

  const downIds = getDownStationIds(stations);
  const subject = `${downIds.join(' and ')} ${downIds.length === 1 ? 'is' : 'are'} down`;

  return (
    <p className={`${styles.alert} ${styles[status]}`} role="alert">
      <TriangleAlert className={styles.icon} aria-hidden="true" />
      {status === 'stopped' ? (
        <span>
          <strong>Line stopped.</strong> {subject}, so no board can get through.
        </span>
      ) : (
        <span>
          <strong>Reduced capacity.</strong> {subject}; boards use the other pick & place machine.
        </span>
      )}
    </p>
  );
}
