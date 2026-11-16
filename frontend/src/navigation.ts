import {
  ChartLine,
  CircleCheckBig,
  CircuitBoard,
  ClipboardList,
  MessagesSquare,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';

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
  { path: '/approvals', label: 'Approvals', icon: CircleCheckBig },
  { path: '/kpis', label: 'KPIs', icon: ChartLine },
];
