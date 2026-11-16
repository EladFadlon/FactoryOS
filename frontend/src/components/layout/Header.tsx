import { Eye } from 'lucide-react';
import { CrisisButton } from '../../features/crisis/CrisisButton';
import { useViewOnly } from '../../hooks/useViewOnly';
import { formatIls } from '../../lib/format';
import { formatSimTime } from '../../lib/simTime';
import { useFactory } from '../../state/factoryContext';
import { BaselineDelta } from '../ui/BaselineDelta';
import styles from './Header.module.css';
import { Readout } from './Readout';
import { ShiftProgress } from './ShiftProgress';

/** The top bar on every screen: clock, headline KPIs, view-only badge, crisis button. */
export function Header() {
  const { clock, kpiSummary } = useFactory();
  const isViewOnly = useViewOnly();
  const { vsBaselinePct } = kpiSummary;

  return (
    <header className={styles.header}>
      <div className={styles.readouts}>
        <Readout
          label="Factory time"
          value={formatSimTime(clock.now)}
          footer={<ShiftProgress minute={clock.now.minute} />}
        />
        <Readout label="On-time delivery" value={`${kpiSummary.onTimePct}%`}>
          <BaselineDelta changePct={vsBaselinePct.onTime} higherIsBetter />
        </Readout>
        <Readout label="Profit today" value={formatIls(kpiSummary.profitTodayIls)}>
          <BaselineDelta changePct={vsBaselinePct.profitToday} higherIsBetter />
        </Readout>
        <Readout label="Scrap rate" value={`${kpiSummary.scrapRatePct}%`}>
          <BaselineDelta changePct={vsBaselinePct.scrapRate} higherIsBetter={false} />
        </Readout>
      </div>
      <div className={styles.actions}>
        {isViewOnly && (
          <span className={styles.viewOnlyBadge}>
            <Eye className={styles.badgeIcon} aria-hidden="true" />
            View-only
          </span>
        )}
        <CrisisButton />
      </div>
    </header>
  );
}
