import { Zap } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { useFactory } from '../../state/factoryContext';
import type { CrisisKind } from '../../types';
import styles from './CrisisButton.module.css';
import { readCrisisLimit, recordCrisis, type CrisisLimitStatus } from './crisisLimit';
import { CrisisMenu } from './CrisisMenu';
import { CRISIS_OPTIONS } from './crisisOptions';

const NOTICE_VISIBLE_MS = 7000;

/**
 * The red "Trigger crisis" button in the header, visible on every screen
 * (also in view-only mode). It opens a menu, enforces the 3-per-10-minutes
 * limit and tells the user where to look after a crisis started.
 */
export function CrisisButton() {
  const { triggerCrisis } = useFactory();
  // `limit` is null while the menu is closed, and holds the limit status while it is open.
  const [limit, setLimit] = useState<CrisisLimitStatus | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setLimit(null);
  }, []);
  useDismiss(containerRef, limit !== null, closeMenu);

  // Hide the notice by itself after a few seconds.
  useEffect(() => {
    if (notice === null) return;
    const timer = setTimeout(() => {
      setNotice(null);
    }, NOTICE_VISIBLE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [notice]);

  function toggleMenu() {
    setNotice(null);
    setLimit(limit === null ? readCrisisLimit(Date.now()) : null);
  }

  async function handleSelect(kind: CrisisKind) {
    const now = Date.now();
    const current = readCrisisLimit(now);
    if (!current.allowed) {
      setLimit(current); // keep the menu open so the user sees the friendly message
      return;
    }
    recordCrisis(now);
    closeMenu();
    try {
      await triggerCrisis(kind);
      setNotice(CRISIS_OPTIONS.find((option) => option.kind === kind)?.triggeredMessage ?? null);
    } catch {
      setNotice('The crisis could not be triggered. Try again.');
    }
  }

  return (
    <div className={styles.container} ref={containerRef}>
      <button
        type="button"
        className={styles.button}
        aria-haspopup="menu"
        aria-expanded={limit !== null}
        onClick={toggleMenu}
      >
        <Zap className={styles.icon} aria-hidden="true" />
        Trigger crisis
      </button>
      {limit !== null && (
        <CrisisMenu
          limit={limit}
          onSelect={(kind) => {
            void handleSelect(kind);
          }}
        />
      )}
      {notice !== null && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
    </div>
  );
}
