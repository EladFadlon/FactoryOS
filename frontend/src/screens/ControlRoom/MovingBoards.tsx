import styles from './MovingBoards.module.css';

const BOARDS_PER_ROUTE = 4;
const TRAVEL_SECONDS = 22;

interface MovingBoardsProps {
  /** SVG path the boards follow. */
  path: string;
  /** 0 to 1: shifts the boards along the path so two routes do not move in step. */
  phase: number;
}

/**
 * Small boards travelling along a conveyor. Decoration only: it shows that the
 * route is running, not the real position of real boards.
 * <animateMotion> is built into SVG, so no animation library is needed.
 */
export function MovingBoards({ path, phase }: MovingBoardsProps) {
  const boardIndexes = Array.from({ length: BOARDS_PER_ROUTE }, (_, index) => index);

  return (
    <g aria-hidden="true">
      {boardIndexes.map((index) => {
        // A negative start time means "already on the way" when the page opens.
        const startSeconds = -((index + phase) / BOARDS_PER_ROUTE) * TRAVEL_SECONDS;
        return (
          <g key={index}>
            <rect className={styles.board} x={-10} y={-6.5} width={20} height={13} rx={2} />
            <rect className={styles.part} x={-6} y={-3} width={5} height={6} rx={1} />
            <circle className={styles.part} cx={4} cy={-2} r={1.4} />
            <circle className={styles.part} cx={4} cy={2.5} r={1.4} />
            <animateMotion
              path={path}
              dur={`${TRAVEL_SECONDS}s`}
              begin={`${startSeconds}s`}
              repeatCount="indefinite"
            />
          </g>
        );
      })}
    </g>
  );
}
