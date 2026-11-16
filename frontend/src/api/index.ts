/**
 * The API layer: the ONLY place in the app that loads data.
 *
 * Today every function reads a mock JSON file from src/mock/ and returns it in
 * a Promise, as if it came from a server. When the backend exists, only the
 * bodies of these functions change (to `fetch(...)` calls). Their names,
 * parameters and return types stay, so no component needs to change.
 */
import { addMinutes } from '../lib/simTime';
import clockJson from '../mock/clock.json';
import crisesJson from '../mock/crises.json';
import decisionsJson from '../mock/decisions.json';
import kpiSummaryJson from '../mock/kpiSummary.json';
import stationHistoriesJson from '../mock/stationHistories.json';
import stationsJson from '../mock/stations.json';
import type {
  CrisisEffect,
  CrisisKind,
  Decision,
  KpiSummary,
  SimClock,
  SimTime,
  Station,
  StationHistory,
  StationPatch,
} from '../types';

/** A small delay so the app behaves like it is talking to a real server. */
const MOCK_DELAY_MS = 150;

/** Wraps mock data in a Promise. Returns a copy, so callers cannot change the mock. */
function respond<T>(data: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(structuredClone(data));
    }, MOCK_DELAY_MS);
  });
}

// --- Mock clock ---------------------------------------------------------------
// The mock "server" clock starts at the time in clock.json when the page loads
// and then keeps running, so decisions created later get a correct time.

const mockClock: SimClock = clockJson;
const pageLoadedAtMs = Date.now();

function mockNow(): SimTime {
  const realSeconds = (Date.now() - pageLoadedAtMs) / 1000;
  return addMinutes(mockClock.now, Math.floor(realSeconds * mockClock.simMinutesPerSecond));
}

// --- Read functions -----------------------------------------------------------

export function getSimClock(): Promise<SimClock> {
  return respond({ ...mockClock, now: mockNow() });
}

/** The 7 stations of the SMT line. */
export function getStations(): Promise<Station[]> {
  return respond(stationsJson as Station[]);
}

/** Today's utilization and queue measurements, one list per station. */
export function getStationHistories(): Promise<StationHistory[]> {
  return respond(stationHistoriesJson);
}

/** Agent decisions, newest first. */
export function getDecisions(): Promise<Decision[]> {
  return respond(decisionsJson as Decision[]);
}

export function getKpiSummary(): Promise<KpiSummary> {
  return respond(kpiSummaryJson);
}

// --- Actions ------------------------------------------------------------------

/** The shape of one entry in mock/crises.json: the effect without ids and times. */
interface CrisisTemplate {
  stationPatches: StationPatch[];
  decisions: Omit<Decision, 'id' | 'time'>[];
}

const crisisTemplates = crisesJson as Record<CrisisKind, CrisisTemplate>;
let crisisDecisionCount = 0;

/**
 * Triggers a crisis and returns what changed.
 * Mock mode: a canned effect from mock/crises.json, stamped with the current time.
 */
export function triggerCrisis(kind: CrisisKind): Promise<CrisisEffect> {
  const template = crisisTemplates[kind];
  const time = mockNow();
  const decisions = template.decisions.map((decision) => {
    crisisDecisionCount += 1;
    return { ...decision, id: `dec-crisis-${crisisDecisionCount}`, time };
  });
  return respond({ kind, stationPatches: template.stationPatches, decisions });
}
