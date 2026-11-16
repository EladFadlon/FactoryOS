import type { Station } from '../../types';
import { ROUTES, type LineRoute } from './lineLayout';

/** A route runs when none of its stations is down. */
export function isRouteRunning(route: LineRoute, stations: Station[]): boolean {
  return !stations.some((station) => route.stationIds.includes(station.id) && station.state === 'down');
}

/**
 * - running: boards can flow through both pick & place machines
 * - reduced: only one of the two routes works
 * - stopped: no board can get through
 */
export type LineStatus = 'running' | 'reduced' | 'stopped';

export function getLineStatus(stations: Station[]): LineStatus {
  const runningRoutes = ROUTES.filter((route) => isRouteRunning(route, stations)).length;
  if (runningRoutes === ROUTES.length) return 'running';
  return runningRoutes > 0 ? 'reduced' : 'stopped';
}

export function countQueuedBoards(stations: Station[]): number {
  return stations.reduce((total, station) => total + station.queueLength, 0);
}

export function getDownStationIds(stations: Station[]): string[] {
  return stations.filter((station) => station.state === 'down').map((station) => station.id);
}

/**
 * The bottleneck is the busiest station: the one with the highest utilization.
 * It limits how many boards the whole line can finish. Null when there are no stations.
 */
export function findBottleneckId(stations: Station[]): string | null {
  let busiest: Station | null = null;
  for (const station of stations) {
    if (busiest === null || station.utilizationPct > busiest.utilizationPct) {
      busiest = station;
    }
  }
  return busiest?.id ?? null;
}
