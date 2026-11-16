import { BASELINE_COLOR, SERIES_COLOR } from '../../components/charts/chartStyle';
import type { LegendItem } from '../../components/charts/ChartLegend';

/** The two series of both profit charts. The agents are the point; the baseline is the grey reference. */
export const AGENTS_SERIES: LegendItem = { label: 'With AI agents', color: SERIES_COLOR };
export const BASELINE_SERIES: LegendItem = { label: 'Baseline (simple rules)', color: BASELINE_COLOR };
export const PROFIT_SERIES = [AGENTS_SERIES, BASELINE_SERIES];
