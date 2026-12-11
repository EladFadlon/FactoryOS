import { addMinutes } from '../lib/simTime';
import type {
  ApprovalResult,
  CrisisEffect,
  DailyKpi,
  Decision,
  KpiSummary,
  MaterialStock,
  Order,
  Purchase,
  SimClock,
  Station,
  StationHistory,
} from '../types';

/** Everything the dashboard knows about the factory right now. */
export interface FactoryData {
  clock: SimClock;
  stations: Station[];
  stationHistories: StationHistory[];
  /** Newest first. */
  decisions: Decision[];
  kpiSummary: KpiSummary;
  /** Oldest first; the last entry is today so far. */
  dailyKpis: DailyKpi[];
  orders: Order[];
  materials: MaterialStock[];
  purchases: Purchase[];
}

export type FactoryState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: FactoryData };

export type FactoryAction =
  | { type: 'loaded'; data: FactoryData }
  | { type: 'failed'; message: string }
  | { type: 'tick' }
  | { type: 'crisisApplied'; effect: CrisisEffect }
  | { type: 'approvalAnswered'; result: ApprovalResult };

export const initialFactoryState: FactoryState = { status: 'loading' };

/**
 * "Update or insert": returns a copy of `items` where every change replaces the
 * item with the same id, or is added at the end when the id is new.
 */
function upsertById<T extends { id: string }>(items: T[], changes: T[]): T[] {
  const untouched = items.filter((item) => !changes.some((change) => change.id === item.id));
  return [...untouched, ...changes];
}

/** Returns a copy of the data with the effect of a crisis merged in. */
export function applyCrisisEffect(data: FactoryData, effect: CrisisEffect): FactoryData {
  const stations = data.stations.map((station) => {
    const patch = effect.stationPatches.find((candidate) => candidate.id === station.id);
    return patch ? { ...station, ...patch } : station;
  });
  return {
    ...data,
    stations,
    decisions: [...effect.decisions, ...data.decisions],
    orders: upsertById(data.orders, effect.orders),
    purchases: upsertById(data.purchases, effect.purchases),
  };
}

/**
 * The single place where the factory data changes.
 * A reducer is a pure function: (old state, what happened) -> new state.
 * It never modifies the old state; it returns a new object.
 */
export function factoryReducer(state: FactoryState, action: FactoryAction): FactoryState {
  if (action.type === 'loaded') {
    return { status: 'ready', data: action.data };
  }
  if (action.type === 'failed') {
    return { status: 'error', message: action.message };
  }
  if (state.status !== 'ready') {
    return state;
  }
  switch (action.type) {
    case 'tick': {
      const clock = { ...state.data.clock, now: addMinutes(state.data.clock.now, 1) };
      return { status: 'ready', data: { ...state.data, clock } };
    }
    case 'crisisApplied':
      return { status: 'ready', data: applyCrisisEffect(state.data, action.effect) };
    case 'approvalAnswered': {
      const { purchaseId, status } = action.result;
      const purchases = state.data.purchases.map((purchase) =>
        purchase.id === purchaseId ? { ...purchase, status } : purchase,
      );
      return { status: 'ready', data: { ...state.data, purchases } };
    }
  }
}
