import { useEffect, useReducer, type ReactNode } from 'react';
import * as api from '../api';
import type { ApprovalAnswer, CrisisKind } from '../types';
import { FactoryContext } from './factoryContext';
import { factoryReducer, initialFactoryState, type FactoryData } from './factoryReducer';
import styles from './FactoryProvider.module.css';

async function loadFactoryData(): Promise<FactoryData> {
  const [clock, stations, stationHistories, decisions, kpiSummary, dailyKpis, orders, materials, purchases] =
    await Promise.all([
      api.getSimClock(),
      api.getStations(),
      api.getStationHistories(),
      api.getDecisions(),
      api.getKpiSummary(),
      api.getDailyKpis(),
      api.getOrders(),
      api.getMaterials(),
      api.getPurchases(),
    ]);
  return {
    clock,
    stations,
    stationHistories,
    decisions,
    kpiSummary,
    dailyKpis,
    orders,
    materials,
    purchases,
  };
}

/**
 * Loads the factory data once through the API layer, keeps it in memory and
 * shares it with every component below it. Screens never call the API directly.
 */
export function FactoryProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(factoryReducer, initialFactoryState);

  useEffect(() => {
    let cancelled = false;
    loadFactoryData()
      .then((data) => {
        if (!cancelled) dispatch({ type: 'loaded', data });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Unknown error';
        if (!cancelled) dispatch({ type: 'failed', message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Move the clock forward one simulated minute at a time.
  const simMinutesPerSecond = state.status === 'ready' ? state.data.clock.simMinutesPerSecond : null;
  useEffect(() => {
    if (simMinutesPerSecond === null) return;
    const timer = setInterval(() => {
      dispatch({ type: 'tick' });
    }, 1000 / simMinutesPerSecond);
    return () => {
      clearInterval(timer);
    };
  }, [simMinutesPerSecond]);

  if (state.status === 'error') {
    return (
      <p className={styles.message} role="alert">
        Could not load the factory data: {state.message}
      </p>
    );
  }
  if (state.status === 'loading') {
    return <p className={styles.message}>Loading factory data…</p>;
  }

  async function triggerCrisis(kind: CrisisKind) {
    const effect = await api.triggerCrisis(kind);
    dispatch({ type: 'crisisApplied', effect });
  }
  async function answerApproval(purchaseId: string, answer: ApprovalAnswer) {
    const result = await api.answerApproval(purchaseId, answer);
    dispatch({ type: 'approvalAnswered', result });
  }
  const value = { ...state.data, triggerCrisis, answerApproval };

  return <FactoryContext value={value}>{children}</FactoryContext>;
}
