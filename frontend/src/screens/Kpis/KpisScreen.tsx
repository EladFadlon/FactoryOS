import { Info } from 'lucide-react';
import { ChartLegend } from '../../components/charts/ChartLegend';
import { Panel } from '../../components/ui/Panel';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { formatIls } from '../../lib/format';
import { useFactory } from '../../state/factoryContext';
import { CumulativeProfitChart } from './CumulativeProfitChart';
import { DailyProfitChart } from './DailyProfitChart';
import { KpiCard } from './KpiCard';
import styles from './KpisScreen.module.css';
import { buildProfitPoints, percentChange } from './profitPoints';
import { PROFIT_SERIES } from './profitSeries';
import { ProfitTable } from './ProfitTable';

/** How the factory is doing, and whether the agents beat the rule-based baseline. */
export function KpisScreen() {
  const { kpiSummary, dailyKpis, clock } = useFactory();
  const { vsBaselinePct } = kpiSummary;
  const points = buildProfitPoints(dailyKpis, clock.now.day);
  const latest = points.at(-1);

  return (
    <div className={styles.stack}>
      <ScreenHeader
        title="KPIs"
        description="The factory is judged on on-time delivery and profit. Every number is compared with the baseline run."
      />
      <dl className={styles.cards} aria-label="Headline numbers">
        <KpiCard
          label="On-time delivery"
          value={`${kpiSummary.onTimePct}%`}
          changePct={vsBaselinePct.onTime}
          higherIsBetter
        />
        <KpiCard
          label="Profit today"
          value={formatIls(kpiSummary.profitTodayIls)}
          changePct={vsBaselinePct.profitToday}
          higherIsBetter
        />
        {latest && (
          <KpiCard
            label="Profit since Day 1"
            value={formatIls(latest.agentsTotal)}
            changePct={percentChange(latest.agentsTotal, latest.baselineTotal)}
            higherIsBetter
          />
        )}
        <KpiCard
          label="Scrap rate"
          value={`${kpiSummary.scrapRatePct}%`}
          changePct={vsBaselinePct.scrapRate}
          higherIsBetter={false}
        />
      </dl>
      <p className={styles.baselineNote}>
        <Info className={styles.noteIcon} aria-hidden="true" />
        The baseline is the same seeded run with simple rule-based policies instead of AI agents.
      </p>

      <div className={styles.charts}>
        <Panel title="Daily profit" aside={<ChartLegend items={PROFIT_SERIES} />}>
          <div className={styles.chartArea}>
            <DailyProfitChart points={points} />
          </div>
        </Panel>
        <Panel title="Profit since Day 1" aside={<ChartLegend items={PROFIT_SERIES} />}>
          <div className={styles.chartArea}>
            <CumulativeProfitChart points={points} />
          </div>
        </Panel>
      </div>
      <ProfitTable points={points} />
    </div>
  );
}
