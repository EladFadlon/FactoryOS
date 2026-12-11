/**
 * All data types of the dashboard.
 *
 * This file is the FUTURE API CONTRACT: the backend will send JSON in exactly
 * these shapes. Components never invent their own data shapes; they import
 * them from here. Ids (machines, materials, products, suppliers) are the same
 * ids as in config/factory.yaml.
 */

// --- Time ---------------------------------------------------------------------

/** A moment in simulated time. One simulated day is one 8-hour shift. */
export interface SimTime {
  /** Day number, starting at 1. */
  day: number;
  /** Minutes since the shift started: 0 to 479. */
  minute: number;
}

/** The simulation clock: what time it is now, and how fast it runs. */
export interface SimClock {
  now: SimTime;
  /** How many simulated minutes pass in one real second. */
  simMinutesPerSecond: number;
}

// --- SMT line -----------------------------------------------------------------

/** Machine types, as in the `type` field of config/factory.yaml. */
export type MachineType =
  | 'paste_printer'
  | 'pick_and_place'
  | 'reflow_oven'
  | 'aoi'
  | 'functional_test'
  | 'rework';

/**
 * - working: processing a board right now
 * - waiting: healthy, but has no board to work on (or cannot pass it on)
 * - down: broken or under repair
 */
export type StationState = 'working' | 'waiting' | 'down';

/** One station (machine) of the SMT line. */
export interface Station {
  /** Machine id from config/factory.yaml, e.g. "pnp-1". */
  id: string;
  type: MachineType;
  state: StationState;
  /** Share of today's shift the station spent working, 0 to 100. */
  utilizationPct: number;
  /** Boards waiting in front of the station. */
  queueLength: number;
  /** Average working time between two failures, in minutes (config/factory.yaml). */
  mtbfMinutes: number;
  /** How long a repair takes, in minutes (config/factory.yaml). */
  repairMinutes: number;
}

/** One measurement of a station during today's shift. */
export interface StationSample {
  /** Minutes since the shift started. */
  minute: number;
  /** Share of the 15 minutes before this moment the station spent working, 0 to 100. */
  utilizationPct: number;
  /** Boards waiting in front of the station at this moment. */
  queueLength: number;
}

/** Today's measurements of one station, oldest first, one every 15 minutes. */
export interface StationHistory {
  stationId: string;
  samples: StationSample[];
}

// --- Orders -------------------------------------------------------------------

/** Product ids, as in the `products` section of config/factory.yaml. */
export type ProductId = 'dev_board' | 'sensor_module' | 'power_supply';

/**
 * - on_time: will ship by its due day
 * - at_risk: may miss its due day if nothing changes
 * - late: the due day has passed and it has not shipped
 */
export type OrderStatus = 'on_time' | 'at_risk' | 'late';

/** One open customer order. */
export interface Order {
  /** e.g. "ORD-17" */
  id: string;
  productId: ProductId;
  /** Boards ordered. */
  quantity: number;
  /** Boards that already passed the functional test. */
  completedQuantity: number;
  /** The simulated day the order must ship. */
  dueDay: number;
  status: OrderStatus;
  /** quantity x customer price of the product, in ILS. */
  valueIls: number;
}

// --- Warehouse ----------------------------------------------------------------

/** Units, as in the `materials` section of config/factory.yaml. */
export type MaterialUnit = 'board' | 'chip' | 'piece' | 'gram';

/** Stock of one material in the warehouse. */
export interface MaterialStock {
  /** Material id from config/factory.yaml, e.g. "mcu". */
  id: string;
  unit: MaterialUnit;
  /** Units physically in the warehouse. */
  stock: number;
  /** Units of that stock already promised to open orders. Never more than `stock`. */
  reserved: number;
  /** Buy more when the free stock (stock - reserved) drops below this. */
  reorderPoint: number;
}

/**
 * - awaiting_approval: costs more than 20,000 ILS, the manager must approve it first
 * - in_transit: ordered, on its way to the warehouse
 * - rejected: the manager said no
 */
export type PurchaseStatus = 'awaiting_approval' | 'in_transit' | 'rejected';

/** One purchase of a material from a supplier. */
export interface Purchase {
  /** e.g. "PO-204" */
  id: string;
  materialId: string;
  /** Supplier id from config/factory.yaml, e.g. "chipdist". */
  supplierId: string;
  quantity: number;
  costIls: number;
  /** The simulated day the delivery is expected. */
  arrivalDay: number;
  status: PurchaseStatus;
  /** Why the Procurement agent wants this purchase. */
  reason: string;
}

/** What the manager can answer to a purchase that waits for approval. */
export type ApprovalAnswer = 'approve' | 'reject';

/** The server's reply to an approval answer: the purchase and its new status. */
export interface ApprovalResult {
  purchaseId: string;
  status: PurchaseStatus;
}

// --- Agent decisions ----------------------------------------------------------

export type AgentName = 'orders' | 'planning' | 'maintenance' | 'procurement' | 'supervisor';

/** One decision taken by an AI agent, explained in plain language. */
export interface Decision {
  id: string;
  time: SimTime;
  agent: AgentName;
  /** What the agent did, in one sentence. */
  summary: string;
  /** Why it did it. */
  reason: string;
}

// --- KPIs ---------------------------------------------------------------------

/** The headline numbers shown in the header on every screen. */
export interface KpiSummary {
  /** Orders shipped by their due date, 0 to 100. */
  onTimePct: number;
  /** Profit of the current simulated day so far, in ILS. */
  profitTodayIls: number;
  /** Boards scrapped out of boards started, 0 to 100. */
  scrapRatePct: number;
  /**
   * Change against the baseline run, in percent. The baseline is the same seeded
   * run with simple rule-based policies instead of AI agents.
   * +12 means "12% higher than the baseline". For scrap rate, lower is better.
   */
  vsBaselinePct: {
    onTime: number;
    profitToday: number;
    scrapRate: number;
  };
}

/** The profit of one simulated day, with the agents and in the baseline run. */
export interface DailyKpi {
  day: number;
  /** Profit of that day in the run with AI agents, in ILS. For today: profit so far. */
  profitIls: number;
  /** Profit of the same day in the baseline run (rule-based policies), in ILS. */
  baselineProfitIls: number;
}

// --- Ask the factory ----------------------------------------------------------

/** The factory's reply to a question typed in the chat. */
export interface ChatAnswer {
  text: string;
  /** False when the factory could not answer the question. */
  understood: boolean;
}

// --- Crises -------------------------------------------------------------------

export type CrisisKind = 'chip_shortage' | 'oven_failure' | 'rush_order';

/** New values for some fields of one station. The id says which station. */
export type StationPatch = Pick<Station, 'id'> &
  Partial<Pick<Station, 'state' | 'utilizationPct' | 'queueLength'>>;

/** What changed in the factory right after a crisis was triggered. */
export interface CrisisEffect {
  kind: CrisisKind;
  stationPatches: StationPatch[];
  /** The agents' first reactions, newest first. */
  decisions: Decision[];
  /** Orders that are new or changed. An order with a known id replaces the old one. */
  orders: Order[];
  /** Purchases that are new or changed. A purchase with a known id replaces the old one. */
  purchases: Purchase[];
}
