import { formatIls } from '../../lib/format';
import type { ProfitPoint } from './profitPoints';

/** The numbers behind both profit charts as a table. Hidden on screen, read by screen readers. */
export function ProfitTable({ points }: { points: ProfitPoint[] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>Profit per day and since Day 1, with AI agents and in the baseline run</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Profit with agents</th>
            <th>Baseline profit</th>
            <th>Total with agents</th>
            <th>Baseline total</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.label}>
              <td>{point.label}</td>
              <td>{formatIls(point.agents)}</td>
              <td>{formatIls(point.baseline)}</td>
              <td>{formatIls(point.agentsTotal)}</td>
              <td>{formatIls(point.baselineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
