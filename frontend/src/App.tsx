import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { ApprovalsScreen } from './screens/Approvals/ApprovalsScreen';
import { ControlRoomScreen } from './screens/ControlRoom/ControlRoomScreen';
import { DecisionFeedScreen } from './screens/DecisionFeed/DecisionFeedScreen';
import { KpisScreen } from './screens/Kpis/KpisScreen';
import { OrdersScreen } from './screens/Orders/OrdersScreen';
import { WarehouseScreen } from './screens/Warehouse/WarehouseScreen';
import { FactoryProvider } from './state/FactoryProvider';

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
          <Route path="/kpis" element={<KpisScreen />} />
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
