import type { Station } from '../../types';
import styles from './Conveyor.module.css';
import { JUNCTIONS, ROUTES } from './lineLayout';
import { isRouteRunning } from './lineStatus';
import { MovingBoards } from './MovingBoards';
import trace from './trace.module.css';

interface ConveyorProps {
  stations: Station[];
  /** False when the user asked their system to reduce animations. */
  showMovingBoards: boolean;
}

/**
 * The conveyor of the two routes. All edges are drawn first and all belts
 * second, so the two routes melt into one shape where they share the line.
 * A route that runs also gets a moving pulse and moving boards.
 */
export function Conveyor({ stations, showMovingBoards }: ConveyorProps) {
  return (
    <g>
      {ROUTES.map((route) => (
        <path key={route.id} className={trace.edge} d={route.path} />
      ))}
      {ROUTES.map((route) => (
        <path key={route.id} className={trace.belt} d={route.path} />
      ))}
      {JUNCTIONS.map((junction) => (
        <circle key={junction.x} className={styles.junction} cx={junction.x} cy={junction.y} r={7} />
      ))}
      {ROUTES.map(
        (route, index) =>
          isRouteRunning(route, stations) && (
            <g key={route.id}>
              <path className={styles.pulse} d={route.path} />
              {showMovingBoards && <MovingBoards path={route.path} phase={index / ROUTES.length} />}
            </g>
          ),
      )}
    </g>
  );
}
