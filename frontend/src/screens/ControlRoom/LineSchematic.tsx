import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { Station } from '../../types';
import { BoardBackdrop } from './BoardBackdrop';
import { BoardLegend } from './BoardLegend';
import { Conveyor } from './Conveyor';
import { CHIP_SHADOW_ID, STATION_POSITIONS, VIEW_HEIGHT, VIEW_WIDTH } from './lineLayout';
import styles from './LineSchematic.module.css';
import { ReworkLoop } from './ReworkLoop';
import { StationChip } from './StationChip';

interface LineSchematicProps {
  stations: Station[];
  selectedStationId: string | null;
  bottleneckId: string | null;
  onSelectStation: (stationId: string) => void;
}

/**
 * The SMT line drawn like a circuit board: conveyors are the traces, stations
 * are the chips. Draw order matters: board first, conveyors and moving boards
 * on top of it, chips last, so boards disappear "into" each machine.
 */
export function LineSchematic({ stations, selectedStationId, bottleneckId, onSelectStation }: LineSchematicProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <svg className={styles.schematic} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} role="group" aria-label="SMT line">
      <defs>
        <filter id={CHIP_SHADOW_ID} x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow className={styles.chipShadow} dx="0" dy="2" stdDeviation="3.5" />
        </filter>
      </defs>
      <BoardBackdrop />
      <BoardLegend />
      <Conveyor stations={stations} showMovingBoards={!prefersReducedMotion} />
      <ReworkLoop />
      {stations.map((station) => {
        const position = STATION_POSITIONS[station.id];
        // A station this drawing does not know (not in lineLayout.ts) is skipped.
        return position ? (
          <StationChip
            key={station.id}
            station={station}
            position={position}
            isSelected={station.id === selectedStationId}
            isBottleneck={station.id === bottleneckId}
            onSelect={() => {
              onSelectStation(station.id);
            }}
          />
        ) : null;
      })}
    </svg>
  );
}
