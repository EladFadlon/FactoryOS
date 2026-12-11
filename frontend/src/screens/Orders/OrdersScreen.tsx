import { Fact } from '../../components/ui/Fact';
import { FactRow } from '../../components/ui/FactRow';
import { Panel } from '../../components/ui/Panel';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import table from '../../components/ui/table.module.css';
import { formatIls } from '../../lib/format';
import { useFactory } from '../../state/factoryContext';
import type { Order, OrderStatus } from '../../types';
import { OrderRow } from './OrderRow';
import styles from './OrdersScreen.module.css';

function countByStatus(orders: Order[], status: OrderStatus): number {
  return orders.filter((order) => order.status === status).length;
}

/** Every open order: what, how many, how far along, when it is due, and whether it will be on time. */
export function OrdersScreen() {
  const { orders, clock } = useFactory();
  // Most urgent first. `toSorted` returns a sorted copy and leaves `orders` unchanged.
  const ordersByDueDay = orders.toSorted((a, b) => a.dueDay - b.dueDay);
  const totalValue = orders.reduce((total, order) => total + order.valueIls, 0);

  return (
    <div className={styles.stack}>
      <ScreenHeader
        title="Orders"
        description="Every open customer order, most urgent first. Late orders lose 2% of their value per day, up to 20%."
      />
      <FactRow>
        <Fact label="Open orders" value={String(orders.length)} />
        <Fact label="On time" value={String(countByStatus(orders, 'on_time'))} />
        <Fact label="At risk" value={String(countByStatus(orders, 'at_risk'))} />
        <Fact label="Late" value={String(countByStatus(orders, 'late'))} />
        <Fact label="Open value" value={formatIls(totalValue)} />
      </FactRow>
      <Panel title="Open orders">
        <div className={table.scroll}>
          <table className={table.table} aria-label="Open orders">
            <thead>
              <tr>
                <th>Order</th>
                <th>Product</th>
                <th className={table.numeric}>Quantity</th>
                <th>Progress</th>
                <th>Due</th>
                <th>Status</th>
                <th className={table.numeric}>Value</th>
              </tr>
            </thead>
            <tbody>
              {ordersByDueDay.map((order) => (
                <OrderRow key={order.id} order={order} today={clock.now.day} />
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
