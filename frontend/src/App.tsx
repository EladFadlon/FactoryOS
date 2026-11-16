import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { NAV_ITEMS } from './navigation';
import { ComingSoonScreen } from './screens/ComingSoon/ComingSoonScreen';
import { ControlRoomScreen } from './screens/ControlRoom/ControlRoomScreen';
import { FactoryProvider } from './state/FactoryProvider';

/** The route table: which screen is shown for which URL. Tests render this with a fake router. */
export function AppRoutes() {
  return (
    <FactoryProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<ControlRoomScreen />} />
          {NAV_ITEMS.filter((item) => item.path !== '/').map((item) => (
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
