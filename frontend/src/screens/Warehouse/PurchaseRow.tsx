import { StatusBadge } from '../../components/ui/StatusBadge';
import table from '../../components/ui/table.module.css';
import {
  formatIls,
  formatNumber,
  MATERIAL_LABELS,
  PURCHASE_STATUS_LABELS,
  PURCHASE_STATUS_TONES,
  SUPPLIER_LABELS,
} from '../../lib/format';
import { describeDayFromToday } from '../../lib/simTime';
import type { Purchase } from '../../types';

interface PurchaseRowProps {
  purchase: Purchase;
  /** The current simulated day, to say how far away the delivery is. */
  today: number;
}

/** One line of the purchases table. */
export function PurchaseRow({ purchase, today }: PurchaseRowProps) {
  return (
    <tr>
      <td className={table.mono}>{purchase.id}</td>
      <td>
        {MATERIAL_LABELS[purchase.materialId] ?? purchase.materialId}
        <span className={table.secondary}>{purchase.materialId}</span>
      </td>
      <td className={table.mono}>
        {purchase.supplierId}
        <span className={table.secondary}>{SUPPLIER_LABELS[purchase.supplierId]}</span>
      </td>
      <td className={table.numeric}>{formatNumber(purchase.quantity)}</td>
      <td className={table.numeric}>{formatIls(purchase.costIls)}</td>
      <td>
        Day {purchase.arrivalDay}
        <span className={table.secondary}>{describeDayFromToday(purchase.arrivalDay, today)}</span>
      </td>
      <td>
        <StatusBadge
          tone={PURCHASE_STATUS_TONES[purchase.status]}
          label={PURCHASE_STATUS_LABELS[purchase.status]}
        />
      </td>
    </tr>
  );
}
