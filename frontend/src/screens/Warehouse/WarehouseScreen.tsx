import { Fact } from '../../components/ui/Fact';
import { FactRow } from '../../components/ui/FactRow';
import { Panel } from '../../components/ui/Panel';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import table from '../../components/ui/table.module.css';
import { formatIls } from '../../lib/format';
import { useFactory } from '../../state/factoryContext';
import { PurchaseRow } from './PurchaseRow';
import { isLowOnStock } from './stockLevel';
import { StockRow } from './StockRow';
import styles from './WarehouseScreen.module.css';

/** What is in the warehouse, what is promised to orders, and what is on its way. */
export function WarehouseScreen() {
  const { materials, purchases, clock } = useFactory();
  // A rejected purchase will never arrive, so it is not listed here.
  const openPurchases = purchases
    .filter((purchase) => purchase.status !== 'rejected')
    .toSorted((a, b) => a.arrivalDay - b.arrivalDay);
  const inTransit = openPurchases.filter((purchase) => purchase.status === 'in_transit');
  const valueInTransit = inTransit.reduce((total, purchase) => total + purchase.costIls, 0);

  return (
    <div className={styles.stack}>
      <ScreenHeader
        title="Warehouse"
        description="Stock per material, what is reserved for open orders, and the purchases on their way."
      />
      <FactRow>
        <Fact label="Materials" value={String(materials.length)} />
        <Fact label="Low on stock" value={String(materials.filter(isLowOnStock).length)} />
        <Fact label="In transit" value={String(inTransit.length)} />
        <Fact label="Awaiting approval" value={String(openPurchases.length - inTransit.length)} />
        <Fact label="Value in transit" value={formatIls(valueInTransit)} />
      </FactRow>

      <Panel
        title="Stock"
        aside={<span className={styles.note}>Free = on hand − reserved. Low = free is below the reorder point.</span>}
      >
        <div className={table.scroll}>
          <table className={table.table} aria-label="Stock">
            <thead>
              <tr>
                <th>Material</th>
                <th className={table.numeric}>On hand</th>
                <th className={table.numeric}>Reserved</th>
                <th className={table.numeric}>Free</th>
                <th className={table.numeric}>Reorder point</th>
                <th>Free vs reorder point</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((material) => (
                <StockRow key={material.id} material={material} />
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Purchases">
        <div className={table.scroll}>
          <table className={table.table} aria-label="Purchases">
            <thead>
              <tr>
                <th>Purchase</th>
                <th>Material</th>
                <th>Supplier</th>
                <th className={table.numeric}>Quantity</th>
                <th className={table.numeric}>Cost</th>
                <th>Expected arrival</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {openPurchases.map((purchase) => (
                <PurchaseRow key={purchase.id} purchase={purchase} today={clock.now.day} />
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
