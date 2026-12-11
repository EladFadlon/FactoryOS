import {
  ChartLine,
  CircleCheckBig,
  CircuitBoard,
  ClipboardList,
  MessagesSquare,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';

/** The URL of the Approvals screen. The sidebar shows a counter next to this link. */
export const APPROVALS_PATH = '/approvals';

/** The screens of the dashboard, in sidebar order. */
export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Control room', icon: CircuitBoard },
  { path: '/orders', label: 'Orders', icon: ClipboardList },
  { path: '/warehouse', label: 'Warehouse', icon: Warehouse },
  { path: '/decisions', label: 'Decision feed', icon: MessagesSquare },
  { path: APPROVALS_PATH, label: 'Approvals', icon: CircleCheckBig },
  { path: '/kpis', label: 'KPIs', icon: ChartLine },
];
