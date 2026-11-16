import { addMinutes } from '../lib/simTime';
import type {
  CrisisEffect,
  Decision,
  KpiSummary,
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
}

export type FactoryState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: FactoryData };

export type FactoryAction =
  | { type: 'loaded'; data: FactoryData }
  | { type: 'failed'; message: string }
  | { type: 'tick' }
  | { type: 'crisisApplied'; effect: CrisisEffect };

export const initialFactoryState: FactoryState = { status: 'loading' };

/** Returns a copy of the data with the effect of a crisis merged in. */
export function applyCrisisEffect(data: FactoryData, effect: CrisisEffect): FactoryData {
  const stations = data.stations.map((station) => {
    const patch = effect.stationPatches.find((candidate) => candidate.id === station.id);
    return patch ? { ...station, ...patch } : station;
  });
  return { ...data, stations, decisions: [...effect.decisions, ...data.decisions] };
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
  }
}
