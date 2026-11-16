import { describe, expect, it } from 'vitest';
import { getDecisions, getKpiSummary, getStationHistories, getStations, triggerCrisis } from './index';

/** The machine ids in config/factory.yaml. The mock data must use exactly these. */
const MACHINE_IDS = ['printer-1', 'pnp-1', 'pnp-2', 'reflow-1', 'aoi-1', 'test-1', 'rework-1'];

describe('api (mock mode)', () => {
  it('returns the 7 stations of config/factory.yaml with valid values', async () => {
    const stations = await getStations();

    expect(stations.map((station) => station.id)).toEqual(MACHINE_IDS);
    for (const station of stations) {
      expect(['working', 'waiting', 'down']).toContain(station.state);
      expect(station.utilizationPct).toBeGreaterThanOrEqual(0);
      expect(station.utilizationPct).toBeLessThanOrEqual(100);
      expect(station.queueLength).toBeGreaterThanOrEqual(0);
    }
  });

  it('returns a copy, so a caller cannot change the mock data', async () => {
    const first = await getStations();
    first.pop();

    const second = await getStations();
    expect(second).toHaveLength(MACHINE_IDS.length);
  });

  it('returns one history per station, with samples in time order', async () => {
    const histories = await getStationHistories();

    expect(histories.map((history) => history.stationId)).toEqual(MACHINE_IDS);
    for (const history of histories) {
      const minutes = history.samples.map((sample) => sample.minute);
      expect(minutes).toEqual([...minutes].sort((a, b) => a - b));
    }
  });

  it('returns decisions newest first', async () => {
    const decisions = await getDecisions();
    const times = decisions.map((decision) => decision.time.day * 1000 + decision.time.minute);

    expect(decisions.length).toBeGreaterThan(0);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('returns the headline KPIs', async () => {
    const kpis = await getKpiSummary();

    expect(kpis.onTimePct).toBeGreaterThan(0);
    expect(kpis.onTimePct).toBeLessThanOrEqual(100);
    expect(kpis.vsBaselinePct.onTime).toBeTypeOf('number');
  });

  it('answers an oven failure with reflow-1 down and new decisions with unique ids', async () => {
    const first = await triggerCrisis('oven_failure');
    const second = await triggerCrisis('oven_failure');

    expect(first.stationPatches).toContainEqual(expect.objectContaining({ id: 'reflow-1', state: 'down' }));
    expect(first.decisions.map((decision) => decision.agent)).toContain('maintenance');

    const ids = [...first.decisions, ...second.decisions].map((decision) => decision.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
