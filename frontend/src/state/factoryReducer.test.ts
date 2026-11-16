import { describe, expect, it } from 'vitest';
import type { CrisisEffect, Order, Station } from '../types';
import { factoryReducer, type FactoryData, type FactoryState } from './factoryReducer';

function makeStation(id: string, overrides: Partial<Station> = {}): Station {
  return {
    id,
    type: 'reflow_oven',
    state: 'working',
    utilizationPct: 70,
    queueLength: 2,
    mtbfMinutes: 6000,
    repairMinutes: 180,
    ...overrides,
  };
}

function makeOrder(id: string, overrides: Partial<Order> = {}): Order {
  return {
    id,
    productId: 'dev_board',
    quantity: 100,
    completedQuantity: 0,
    dueDay: 7,
    status: 'on_time',
    valueIls: 6000,
    ...overrides,
  };
}

function makeReadyState(overrides: Partial<FactoryData> = {}): FactoryState {
  return {
    status: 'ready',
    data: {
      clock: { now: { day: 4, minute: 478 }, simMinutesPerSecond: 1 },
      stations: [makeStation('reflow-1'), makeStation('aoi-1')],
      stationHistories: [],
      decisions: [
        { id: 'old', time: { day: 4, minute: 10 }, agent: 'orders', summary: 'Old', reason: 'Because' },
      ],
      kpiSummary: {
        onTimePct: 90,
        profitTodayIls: 1000,
        scrapRatePct: 2,
        vsBaselinePct: { onTime: 10, profitToday: 5, scrapRate: -10 },
      },
      dailyKpis: [],
      orders: [makeOrder('ORD-1')],
      materials: [],
      purchases: [],
      ...overrides,
    },
  };
}

/** Narrows the state to "ready" so the tests can read its data. */
function dataOf(state: FactoryState): FactoryData {
  if (state.status !== 'ready') throw new Error(`expected ready state, got ${state.status}`);
  return state.data;
}

describe('factoryReducer', () => {
  it('moves the clock one minute per tick and rolls over to the next day', () => {
    const afterOneTick = factoryReducer(makeReadyState(), { type: 'tick' });
    const afterTwoTicks = factoryReducer(afterOneTick, { type: 'tick' });

    expect(dataOf(afterOneTick).clock.now).toEqual({ day: 4, minute: 479 });
    expect(dataOf(afterTwoTicks).clock.now).toEqual({ day: 5, minute: 0 });
  });

  it('applies a crisis: patches only the named station and puts new decisions first', () => {
    const before = makeReadyState();
    const effect: CrisisEffect = {
      kind: 'oven_failure',
      stationPatches: [{ id: 'reflow-1', state: 'down', queueLength: 9 }],
      decisions: [
        { id: 'new', time: { day: 4, minute: 300 }, agent: 'maintenance', summary: 'New', reason: 'Why' },
      ],
      orders: [],
      purchases: [],
    };

    const after = dataOf(factoryReducer(before, { type: 'crisisApplied', effect }));

    expect(after.stations[0]).toMatchObject({ id: 'reflow-1', state: 'down', queueLength: 9, utilizationPct: 70 });
    expect(after.stations[1]).toEqual(makeStation('aoi-1'));
    expect(after.decisions.map((decision) => decision.id)).toEqual(['new', 'old']);
    // A reducer must not change the old state: React compares old and new to know what to redraw.
    expect(dataOf(before).stations[0]?.state).toBe('working');
  });

  it('applies a crisis: replaces an order with a known id and adds an order with a new id', () => {
    const effect: CrisisEffect = {
      kind: 'rush_order',
      stationPatches: [],
      decisions: [],
      orders: [makeOrder('ORD-1', { status: 'at_risk' }), makeOrder('ORD-2')],
      purchases: [],
    };

    const after = dataOf(factoryReducer(makeReadyState(), { type: 'crisisApplied', effect }));

    expect(after.orders).toEqual([makeOrder('ORD-1', { status: 'at_risk' }), makeOrder('ORD-2')]);
  });

  it('ignores ticks while the data is still loading', () => {
    expect(factoryReducer({ status: 'loading' }, { type: 'tick' })).toEqual({ status: 'loading' });
  });
});
