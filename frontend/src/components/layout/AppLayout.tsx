import { Outlet } from 'react-router';
import styles from './AppLayout.module.css';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

/** The frame around every screen. <Outlet /> is where the current screen is drawn. */
export function AppLayout() {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.page}>
        <Header />
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
