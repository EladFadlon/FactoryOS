import { Meter } from '../../components/ui/Meter';
import { StatusBadge } from '../../components/ui/StatusBadge';
import table from '../../components/ui/table.module.css';
import {
  formatIls,
  formatNumber,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  PRODUCT_LABELS,
} from '../../lib/format';
import { describeDayFromToday } from '../../lib/simTime';
import type { Order } from '../../types';

interface OrderRowProps {
  order: Order;
  /** The current simulated day, to say how far away the due day is. */
  today: number;
}

/** One line of the orders table. */
export function OrderRow({ order, today }: OrderRowProps) {
  return (
    <tr>
      <td className={table.mono}>{order.id}</td>
      <td>{PRODUCT_LABELS[order.productId]}</td>
      <td className={table.numeric}>{formatNumber(order.quantity)}</td>
      <td>
        <Meter
          fraction={order.completedQuantity / order.quantity}
          tone="accent"
          label={`${order.completedQuantity} of ${order.quantity} boards done`}
        />
        <span className={table.secondary}>
          {formatNumber(order.completedQuantity)} of {formatNumber(order.quantity)} done
        </span>
      </td>
      <td>
        Day {order.dueDay}
        <span className={table.secondary}>{describeDayFromToday(order.dueDay, today)}</span>
      </td>
      <td>
        <StatusBadge tone={ORDER_STATUS_TONES[order.status]} label={ORDER_STATUS_LABELS[order.status]} />
      </td>
      <td className={table.numeric}>{formatIls(order.valueIls)}</td>
    </tr>
  );
}
