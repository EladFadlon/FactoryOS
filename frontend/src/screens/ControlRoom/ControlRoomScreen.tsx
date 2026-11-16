import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Panel } from '../../components/ui/Panel';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { useFactory } from '../../state/factoryContext';
import styles from './ControlRoomScreen.module.css';
import { LatestDecisions } from './LatestDecisions';
import { LineAlert } from './LineAlert';
import { LineSchematic } from './LineSchematic';
import { findBottleneckId } from './lineStatus';
import { LineSummary } from './LineSummary';
import { StationInspector } from './StationInspector';

/** Home screen: the SMT line right now, one station in detail, and the latest agent decisions. */
export function ControlRoomScreen() {
  const { stations, stationHistories, decisions } = useFactory();
  const { search } = useLocation();
  // Which station the user clicked. Null until the first click: then we show the bottleneck.
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);

  const bottleneckId = findBottleneckId(stations);
  const inspectedId = selectedStationId ?? bottleneckId;
  const inspectedStation = stations.find((station) => station.id === inspectedId);
  const inspectedHistory = stationHistories.find((history) => history.stationId === inspectedId);

  return (
    <>
      <ScreenHeader
        title="Control room"
        description="The SMT line right now. Boards enter on the left, pass every station and leave on the right."
      />
      <div className={styles.stack}>
        <Panel title="SMT line" aside={<LineSummary stations={stations} />}>
          <LineAlert stations={stations} />
          <div className={styles.schematicScroll}>
            <LineSchematic
              stations={stations}
              selectedStationId={inspectedId}
              bottleneckId={bottleneckId}
              onSelectStation={setSelectedStationId}
            />
          </div>
        </Panel>

        <div className={styles.lowerRow}>
          {inspectedStation && (
            <StationInspector
              station={inspectedStation}
              samples={inspectedHistory?.samples ?? []}
              isBottleneck={inspectedStation.id === bottleneckId}
            />
          )}
          <Panel
            title="Latest agent decisions"
            aside={
              <Link className={styles.feedLink} to={{ pathname: '/decisions', search }}>
                Open the decision feed
              </Link>
            }
          >
            <LatestDecisions decisions={decisions} />
          </Panel>
        </div>
      </div>
    </>
  );
}
