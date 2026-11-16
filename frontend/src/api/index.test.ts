import { describe, expect, it } from 'vitest';
import { EXAMPLE_QUESTIONS } from '../features/ask/exampleQuestions';
import {
  answerApproval,
  askFactory,
  getDailyKpis,
  getDecisions,
  getKpiSummary,
  getMaterials,
  getOrders,
  getPurchases,
  getStationHistories,
  getStations,
  triggerCrisis,
} from './index';

/** The machine ids in config/factory.yaml. The mock data must use exactly these. */
const MACHINE_IDS = ['printer-1', 'pnp-1', 'pnp-2', 'reflow-1', 'aoi-1', 'test-1', 'rework-1'];

/** Customer prices, material ids and the approval limit of config/factory.yaml. */
const PRICE_ILS = { dev_board: 60, sensor_module: 65, power_supply: 55 };
const MATERIAL_IDS = [
  'pcb_devboard',
  'pcb_sensor',
  'pcb_psu',
  'mcu',
  'sensor_ic',
  'power_ic',
  'passives',
  'connector',
  'solder_paste',
];
const APPROVAL_THRESHOLD_ILS = 20_000;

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

  it('prices every order with the customer prices of config/factory.yaml', async () => {
    const orders = await getOrders();

    expect(orders.length).toBeGreaterThan(0);
    for (const order of orders) {
      expect(order.valueIls).toBe(order.quantity * PRICE_ILS[order.productId]);
      expect(order.completedQuantity).toBeLessThanOrEqual(order.quantity);
    }
  });

  it('returns every material of config/factory.yaml, never reserving more than the stock', async () => {
    const materials = await getMaterials();

    expect(materials.map((material) => material.id)).toEqual(MATERIAL_IDS);
    for (const material of materials) {
      expect(material.reserved).toBeLessThanOrEqual(material.stock);
    }
  });

  it('never ships a purchase above the approval limit without approval', async () => {
    const purchases = await getPurchases();
    const { purchases: afterShortage } = await triggerCrisis('chip_shortage');

    for (const purchase of [...purchases, ...afterShortage]) {
      expect(MATERIAL_IDS).toContain(purchase.materialId);
      if (purchase.costIls > APPROVAL_THRESHOLD_ILS) {
        expect(purchase.status).toBe('awaiting_approval');
      }
    }
    expect(afterShortage.some((purchase) => purchase.status === 'awaiting_approval')).toBe(true);
  });

  it('turns an approval answer into the new purchase status', async () => {
    expect(await answerApproval('PO-205', 'approve')).toEqual({ purchaseId: 'PO-205', status: 'in_transit' });
    expect(await answerApproval('PO-205', 'reject')).toEqual({ purchaseId: 'PO-205', status: 'rejected' });
  });

  it('returns the profit of each day, oldest first, for both runs', async () => {
    const days = (await getDailyKpis()).map((kpi) => kpi.day);

    expect(days).toEqual([1, 2, 3, 4]);
  });

  it('has a prepared answer for every example question of the chat', async () => {
    for (const question of EXAMPLE_QUESTIONS) {
      const answer = await askFactory(question);
      expect(answer.understood, question).toBe(true);
    }
    expect((await askFactory('What is the weather?')).understood).toBe(false);
  });
});
