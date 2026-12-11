import { Meter } from '../../components/ui/Meter';
import { StatusBadge } from '../../components/ui/StatusBadge';
import table from '../../components/ui/table.module.css';
import { formatNumber, MATERIAL_LABELS, MATERIAL_UNIT_LABELS } from '../../lib/format';
import type { MaterialStock } from '../../types';
import { getFreeStock, isLowOnStock } from './stockLevel';

/** The level bar is as wide as twice the reorder point, so the reorder mark sits in the middle. */
const REORDER_MARK = 0.5;

/** One line of the stock table. */
export function StockRow({ material }: { material: MaterialStock }) {
  const free = getFreeStock(material);
  const isLow = isLowOnStock(material);

  return (
    <tr>
      <td>
        {MATERIAL_LABELS[material.id] ?? material.id}
        <span className={table.secondary}>
          {material.id} · {MATERIAL_UNIT_LABELS[material.unit]}
        </span>
      </td>
      <td className={table.numeric}>{formatNumber(material.stock)}</td>
      <td className={table.numeric}>{formatNumber(material.reserved)}</td>
      <td className={table.numeric}>{formatNumber(free)}</td>
      <td className={table.numeric}>{formatNumber(material.reorderPoint)}</td>
      <td>
        <Meter
          fraction={(free / material.reorderPoint) * REORDER_MARK}
          tone={isLow ? 'warning' : 'good'}
          markerFraction={REORDER_MARK}
          label={`${free} free, reorder point ${material.reorderPoint}`}
        />
      </td>
      <td>
        <StatusBadge tone={isLow ? 'warning' : 'good'} label={isLow ? 'Low' : 'OK'} />
      </td>
    </tr>
  );
}
