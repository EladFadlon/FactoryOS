import type { Tone } from '../components/ui/StatusBadge';
import type {
  AgentName,
  MachineType,
  MaterialUnit,
  OrderStatus,
  ProductId,
  PurchaseStatus,
  StationState,
} from '../types';

/** 4280 -> "4,280 ₪" */
export function formatIls(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ₪`;
}

/** 52000 -> "52,000" */
export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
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

export const PRODUCT_LABELS: Record<ProductId, string> = {
  dev_board: 'Dev board',
  sensor_module: 'Sensor module',
  power_supply: 'Power supply',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  on_time: 'On time',
  at_risk: 'At risk',
  late: 'Late',
};

export const ORDER_STATUS_TONES: Record<OrderStatus, Tone> = {
  on_time: 'good',
  at_risk: 'warning',
  late: 'bad',
};

export const PURCHASE_STATUS_LABELS: Record<PurchaseStatus, string> = {
  awaiting_approval: 'Awaiting approval',
  in_transit: 'In transit',
  rejected: 'Rejected',
};

export const PURCHASE_STATUS_TONES: Record<PurchaseStatus, Tone> = {
  awaiting_approval: 'warning',
  in_transit: 'good',
  rejected: 'bad',
};

export const MATERIAL_UNIT_LABELS: Record<MaterialUnit, string> = {
  board: 'boards',
  chip: 'chips',
  piece: 'pieces',
  gram: 'grams',
};

/**
 * Readable names for the material and supplier ids of config/factory.yaml.
 * `Partial` because an id that is missing here gives `undefined`; callers then show the id itself.
 */
export const MATERIAL_LABELS: Partial<Record<string, string>> = {
  pcb_devboard: 'Dev board PCB',
  pcb_sensor: 'Sensor module PCB',
  pcb_psu: 'Power supply PCB',
  mcu: 'Microcontroller',
  sensor_ic: 'Sensor chip',
  power_ic: 'Power chip',
  passives: 'Passive components',
  connector: 'Connectors',
  solder_paste: 'Solder paste',
};

export const SUPPLIER_LABELS: Partial<Record<string, string>> = {
  chipdist: 'Distributor: cheap, slow',
  chipbroker: 'Broker: fast, about 3× the price',
  'passives-il': 'Passives supplier',
  pcbfab: 'PCB manufacturer',
  solderco: 'Solder paste supplier',
};
