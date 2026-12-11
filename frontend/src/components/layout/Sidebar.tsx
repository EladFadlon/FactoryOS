import { NavLink, useLocation } from 'react-router';
import { APPROVALS_PATH, NAV_ITEMS } from '../../navigation';
import { useFactory } from '../../state/factoryContext';
import { BrandMark } from './BrandMark';
import styles from './Sidebar.module.css';

/** The navigation on the left: one link per screen. */
export function Sidebar() {
  // Keep the query string (e.g. `?view=1`) when moving between screens.
  const { search } = useLocation();
  const { purchases } = useFactory();
  const waitingApprovals = purchases.filter((purchase) => purchase.status === 'awaiting_approval').length;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <BrandMark />
        <div>
          <p className={styles.brandName}>
            FACTORY<span className={styles.brandAccent}>OS</span>
          </p>
          <p className={styles.brandLine}>PCB assembly · SMT line</p>
        </div>
      </div>
      <nav className={styles.nav} aria-label="Screens">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={{ pathname: item.path, search }}
            end
            className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
          >
            <item.icon className={styles.icon} aria-hidden="true" />
            {item.label}
            {item.path === APPROVALS_PATH && waitingApprovals > 0 && (
              <span className={styles.counter} aria-label={`${waitingApprovals} waiting`}>
                {waitingApprovals}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className={styles.mode}>
        <p className={styles.modeTitle}>
          <span className={styles.modeDot} aria-hidden="true" />
          Mock data
        </p>
        <p className={styles.modeText}>The simulation and the agents are not connected yet.</p>
      </div>
    </aside>
  );
}
