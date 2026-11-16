import type { KeyboardEvent } from 'react';
import { MACHINE_TYPE_LABELS, STATION_STATE_LABELS } from '../../lib/format';
import type { Station } from '../../types';
import { CHIP_HEIGHT, CHIP_SHADOW_ID, CHIP_WIDTH, type Point } from './lineLayout';
import { QueueMeter } from './QueueMeter';
import styles from './StationChip.module.css';

interface StationChipProps {
  station: Station;
  position: Point;
  isSelected: boolean;
  isBottleneck: boolean;
  onSelect: () => void;
}

const PADDING = 12;
const HEADER_HEIGHT = 24;
const QUEUE_COLUMN_X = 94;
const BAR_WIDTH = 68;
/** The header band: a rectangle whose two top corners are rounded like the chip's. */
const HEADER_PATH = `M0,${HEADER_HEIGHT} V4 a4,4 0 0 1 4,-4 H${CHIP_WIDTH - 4} a4,4 0 0 1 4,4 V${HEADER_HEIGHT} Z`;

/**
 * One station, drawn like a chip on a circuit board and colored by its state.
 * It works as a button: click it (or press Enter) to inspect the station.
 */
export function StationChip({ station, position, isSelected, isBottleneck, onSelect }: StationChipProps) {
  const typeLabel = MACHINE_TYPE_LABELS[station.type];
  const stateLabel = STATION_STATE_LABELS[station.state];
  const description = `${station.id}, ${typeLabel}: ${stateLabel}, ${station.utilizationPct}% utilization, ${station.queueLength} boards in queue`;
  const classNames = [styles.chip, styles[station.state], isSelected ? styles.selected : ''].join(' ');

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
    }
  }

  return (
    <g
      className={classNames}
      transform={`translate(${position.x} ${position.y})`}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={description}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
    >
      <rect className={styles.selectionRing} x={-7} y={-7} width={CHIP_WIDTH + 14} height={CHIP_HEIGHT + 14} rx={8} />
      {station.state === 'down' && (
        <rect className={styles.alarm} x={-3} y={-3} width={CHIP_WIDTH + 6} height={CHIP_HEIGHT + 6} rx={6} />
      )}
      <line className={styles.pins} x1={PADDING} x2={CHIP_WIDTH - PADDING} y1={-4} y2={-4} />
      <line className={styles.pins} x1={PADDING} x2={CHIP_WIDTH - PADDING} y1={CHIP_HEIGHT + 4} y2={CHIP_HEIGHT + 4} />
      <rect className={styles.body} width={CHIP_WIDTH} height={CHIP_HEIGHT} rx={4} filter={`url(#${CHIP_SHADOW_ID})`} />

      <path className={styles.header} d={HEADER_PATH} />
      <circle className={styles.ledHalo} cx={14} cy={12} r={7.5} />
      <circle className={styles.led} cx={14} cy={12} r={4} />
      <text className={styles.state} x={27} y={16}>
        {stateLabel}
      </text>

      <text className={styles.id} x={PADDING} y={45}>
        {station.id}
      </text>
      <text className={styles.label} x={PADDING} y={61}>
        {typeLabel}
      </text>
      <line className={styles.divider} x1={PADDING} x2={CHIP_WIDTH - PADDING} y1={69} y2={69} />

      <text className={styles.label} x={PADDING} y={82}>
        Utilization
      </text>
      <text className={styles.value} x={PADDING} y={100}>
        {station.utilizationPct}%
      </text>
      <rect className={styles.barTrack} x={PADDING} y={104} width={BAR_WIDTH} height={3} />
      <rect className={styles.barFill} x={PADDING} y={104} width={(BAR_WIDTH * station.utilizationPct) / 100} height={3} />

      <text className={styles.label} x={QUEUE_COLUMN_X} y={82}>
        Queue
      </text>
      <text className={styles.value} x={QUEUE_COLUMN_X} y={100}>
        {station.queueLength}
      </text>
      <QueueMeter count={station.queueLength} x={QUEUE_COLUMN_X} y={104} />

      {isBottleneck && (
        <g transform={`translate(${CHIP_WIDTH - 86} -10)`}>
          <rect className={styles.tag} width={80} height={17} rx={2} />
          <text className={styles.tagText} x={40} y={12.5} textAnchor="middle">
            BOTTLENECK
          </text>
        </g>
      )}
    </g>
  );
}
