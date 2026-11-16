import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { NAV_ITEMS } from './navigation';
import { ComingSoonScreen } from './screens/ComingSoon/ComingSoonScreen';
import { ApprovalsScreen } from './screens/Approvals/ApprovalsScreen';
import { ControlRoomScreen } from './screens/ControlRoom/ControlRoomScreen';
import { DecisionFeedScreen } from './screens/DecisionFeed/DecisionFeedScreen';
import { OrdersScreen } from './screens/Orders/OrdersScreen';
import { WarehouseScreen } from './screens/Warehouse/WarehouseScreen';
import { FactoryProvider } from './state/FactoryProvider';

/** Screens that still show a placeholder. Removed when the last screen is built. */
const NOT_BUILT_YET = ['/kpis'];

/** The route table: which screen is shown for which URL. Tests render this with a fake router. */
export function AppRoutes() {
  return (
    <FactoryProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<ControlRoomScreen />} />
          <Route path="/orders" element={<OrdersScreen />} />
          <Route path="/warehouse" element={<WarehouseScreen />} />
          <Route path="/decisions" element={<DecisionFeedScreen />} />
          <Route path="/approvals" element={<ApprovalsScreen />} />
          {NAV_ITEMS.filter((item) => NOT_BUILT_YET.includes(item.path)).map((item) => (
            <Route key={item.path} path={item.path} element={<ComingSoonScreen title={item.label} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </FactoryProvider>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
