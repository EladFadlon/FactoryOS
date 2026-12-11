import { describe, expect, it } from 'vitest';
import type { Station, StationState } from '../../types';
import { findBottleneckId, getLineStatus } from './lineStatus';

function makeStations(states: Partial<Record<string, StationState>> = {}): Station[] {
  const ids = ['printer-1', 'pnp-1', 'pnp-2', 'reflow-1', 'aoi-1', 'test-1', 'rework-1'];
  return ids.map((id, index) => ({
    id,
    type: 'aoi',
    state: states[id] ?? 'working',
    utilizationPct: 50 + index,
    queueLength: 1,
    mtbfMinutes: 1000,
    repairMinutes: 60,
  }));
}

describe('getLineStatus', () => {
  it('is running when no station on the routes is down', () => {
    expect(getLineStatus(makeStations())).toBe('running');
    // rework-1 is a side loop: the line still runs without it.
    expect(getLineStatus(makeStations({ 'rework-1': 'down' }))).toBe('running');
  });

  it('is reduced when one of the two pick & place machines is down', () => {
    expect(getLineStatus(makeStations({ 'pnp-2': 'down' }))).toBe('reduced');
  });

  it('is stopped when a station shared by both routes is down', () => {
    expect(getLineStatus(makeStations({ 'reflow-1': 'down' }))).toBe('stopped');
    expect(getLineStatus(makeStations({ 'pnp-1': 'down', 'pnp-2': 'down' }))).toBe('stopped');
  });
});

describe('findBottleneckId', () => {
  it('picks the station with the highest utilization', () => {
    const stations = makeStations();
    const pnp1 = stations.find((station) => station.id === 'pnp-1');
    if (pnp1) pnp1.utilizationPct = 97;

    expect(findBottleneckId(stations)).toBe('pnp-1');
  });

  it('returns null when there are no stations', () => {
    expect(findBottleneckId([])).toBeNull();
  });
});
