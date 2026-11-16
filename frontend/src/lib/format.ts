import type { Tone } from '../components/ui/StatusBadge';
import type { AgentName, MachineType, StationState } from '../types';

/** 4280 -> "4,280 ₪" */
export function formatIls(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ₪`;
}

/** 12 -> "+12%", -20 -> "−20%" (with a real minus sign). */
export function formatSignedPct(value: number): string {
  return `${value < 0 ? '−' : '+'}${Math.abs(value)}%`;
}

/** (1, "station") -> "1 station"; (3, "station") -> "3 stations" */
export function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

export const STATION_STATE_LABELS: Record<StationState, string> = {
  working: 'Working',
  waiting: 'Waiting',
  down: 'Down',
};

/** Which badge color each station state gets. */
export const STATION_STATE_TONES: Record<StationState, Tone> = {
  working: 'good',
  waiting: 'warning',
  down: 'bad',
};

export const MACHINE_TYPE_LABELS: Record<MachineType, string> = {
  paste_printer: 'Paste printer',
  pick_and_place: 'Pick & place',
  reflow_oven: 'Reflow oven',
  aoi: 'Optical inspection',
  functional_test: 'Functional test',
  rework: 'Rework',
};

export const AGENT_LABELS: Record<AgentName, string> = {
  orders: 'Orders',
  planning: 'Planning',
  maintenance: 'Maintenance',
  procurement: 'Procurement',
  supervisor: 'Supervisor',
};
