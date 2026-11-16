/**
 * Where everything is drawn in the line schematic.
 * All numbers are in SVG units: the drawing is 1040 x 470 units and the
 * browser scales it to the available width.
 *
 * This is presentation only, so it lives in the frontend and not in the API.
 * The API says WHAT each station is doing; this file says WHERE it is drawn.
 */
export const VIEW_WIDTH = 1040;
export const VIEW_HEIGHT = 470;
export const CHIP_WIDTH = 144;
export const CHIP_HEIGHT = 112;
/** Id of the soft shadow under every chip: defined once in LineSchematic, used by each StationChip. */
export const CHIP_SHADOW_ID = 'chip-shadow';
/** Height of the main conveyor: the vertical middle of the stations on the main row. */
export const MAIN_TRACE_Y = 176;

export interface Point {
  x: number;
  y: number;
}

/**
 * Top-left corner of each station, by machine id (config/factory.yaml).
 * `Partial` because a lookup with an unknown id gives `undefined`.
 */
export const STATION_POSITIONS: Partial<Record<string, Point>> = {
  'printer-1': { x: 48, y: 120 },
  'pnp-1': { x: 248, y: 52 },
  'pnp-2': { x: 248, y: 188 },
  'reflow-1': { x: 448, y: 120 },
  'aoi-1': { x: 648, y: 120 },
  'test-1': { x: 848, y: 120 },
  'rework-1': { x: 648, y: 310 },
};

/** One way a board can travel through the line, from the left edge to the right edge. */
export interface LineRoute {
  id: string;
  /** The stations on this route, in order. */
  stationIds: string[];
  /**
   * SVG path of the conveyor. It turns with short 45° corners, the way traces
   * are routed on a real circuit board.
   */
  path: string;
}

/** Boards go through pnp-1 OR pnp-2, so there are two routes that share the rest of the line. */
export const ROUTES: LineRoute[] = [
  {
    id: 'via-pnp-1',
    stationIds: ['printer-1', 'pnp-1', 'reflow-1', 'aoi-1', 'test-1'],
    path: 'M0,176 H204 L220,160 V124 L236,108 H404 L420,124 V160 L436,176 H1040',
  },
  {
    id: 'via-pnp-2',
    stationIds: ['printer-1', 'pnp-2', 'reflow-1', 'aoi-1', 'test-1'],
    path: 'M0,176 H204 L220,192 V228 L236,244 H404 L420,228 V192 L436,176 H1040',
  },
];

/** Where the two routes split and join again. Drawn as small round pads. */
export const JUNCTIONS: Point[] = [
  { x: 204, y: 176 },
  { x: 436, y: 176 },
];

/** Boards that fail inspection go down to rework-1 and come back up to aoi-1. */
export const REWORK_LOOP = {
  toRework: { path: 'M692,232 V310', arrow: '686,266 698,266 692,277', label: { x: 681, y: 275 } },
  fromRework: { path: 'M748,310 V232', arrow: '742,277 754,277 748,266', label: { x: 759, y: 275 } },
};

/** The four screw holes in the corners of the board (decoration). */
export const MOUNTING_HOLES: Point[] = [
  { x: 24, y: 24 },
  { x: VIEW_WIDTH - 24, y: 24 },
  { x: 24, y: VIEW_HEIGHT - 24 },
  { x: VIEW_WIDTH - 24, y: VIEW_HEIGHT - 24 },
];

/** Top-left corner of the color legend, in the free area at the bottom left. */
export const LEGEND_POSITION: Point = { x: 48, y: 356 };
