import { TrendChart } from '../../components/charts/TrendChart';
import { Fact } from '../../components/ui/Fact';
import { Panel } from '../../components/ui/Panel';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  MACHINE_TYPE_LABELS,
  pluralize,
  STATION_STATE_LABELS,
  STATION_STATE_TONES,
} from '../../lib/format';
import { SHIFT_MINUTES } from '../../lib/simTime';
import type { Station, StationSample } from '../../types';
import styles from './StationInspector.module.css';

interface StationInspectorProps {
  station: Station;
  /** Today's measurements of this station, oldest first. */
  samples: StationSample[];
  isBottleneck: boolean;
}

/** The queue axis grows in steps of 4 boards, and never goes below 4. */
function getQueueAxisMax(samples: StationSample[]): number {
  const longestQueue = Math.max(0, ...samples.map((sample) => sample.queueLength));
  return Math.max(4, Math.ceil(longestQueue / 4) * 4);
}

/** Details of the station selected on the line: key numbers and today's trends. */
export function StationInspector({ station, samples, isBottleneck }: StationInspectorProps) {
  const shiftsBetweenFailures = Math.round(station.mtbfMinutes / SHIFT_MINUTES);

  return (
    <Panel
      title="Station inspector"
      aside={<span className={styles.hint}>Click a station on the line to inspect it</span>}
    >
      <div className={styles.content}>
        <div className={styles.identity}>
          <h3 className={styles.id}>{station.id}</h3>
          <span className={styles.type}>{MACHINE_TYPE_LABELS[station.type]}</span>
          <StatusBadge tone={STATION_STATE_TONES[station.state]} label={STATION_STATE_LABELS[station.state]} />
          {isBottleneck && <span className={styles.bottleneck}>Bottleneck</span>}
        </div>

        <dl className={styles.facts}>
          <Fact label="Utilization today" value={`${station.utilizationPct}%`} />
          <Fact label="Queue now" value={pluralize(station.queueLength, 'board')} />
          <Fact label="Time between failures" value={`about ${pluralize(shiftsBetweenFailures, 'shift')}`} />
          <Fact label="Typical repair" value={`${station.repairMinutes} min`} />
        </dl>

        <div className={styles.charts}>
          <TrendChart
            title="Utilization"
            caption="share of each 15 minutes spent working"
            points={samples.map((sample) => ({ minute: sample.minute, value: sample.utilizationPct }))}
            maxValue={100}
            formatValue={(value) => `${value}%`}
            shape="smooth"
          />
          <TrendChart
            title="Queue"
            caption="boards waiting in front of the station"
            points={samples.map((sample) => ({ minute: sample.minute, value: sample.queueLength }))}
            maxValue={getQueueAxisMax(samples)}
            formatValue={(value) => String(value)}
            shape="steps"
          />
        </div>
      </div>
    </Panel>
  );
}
