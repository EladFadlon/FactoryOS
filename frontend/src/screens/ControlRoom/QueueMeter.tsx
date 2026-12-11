import styles from './QueueMeter.module.css';

const SEGMENTS = 8;
const SEGMENT_WIDTH = 4;
const SEGMENT_GAP = 1;

interface QueueMeterProps {
  /** Boards waiting. More than 8 simply fills every segment. */
  count: number;
  x: number;
  y: number;
}

/** A row of 8 small segments; one lights up for every board in the queue. */
export function QueueMeter({ count, x, y }: QueueMeterProps) {
  const segmentIndexes = Array.from({ length: SEGMENTS }, (_, index) => index);

  return (
    <g>
      {segmentIndexes.map((index) => (
        <rect
          key={index}
          className={index < count ? styles.filled : styles.empty}
          x={x + index * (SEGMENT_WIDTH + SEGMENT_GAP)}
          y={y}
          width={SEGMENT_WIDTH}
          height={3}
        />
      ))}
    </g>
  );
}
