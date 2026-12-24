import { Outlet } from 'react-router';
import { Tabs } from '../../components/Tabs.jsx';

const tabs = [
  { to: '/finance', label: 'Overview' },
  { to: '/finance/transactions', label: 'Transactions' },
  { to: '/finance/budgets', label: 'Budgets' },
  { to: '/finance/savings', label: 'Savings' },
];

export function FinanceLayout() {
  return (
    <>
      <Tabs label="Finance" tabs={tabs} borderClass="border-area-finance" />
      <Outlet />
    </>
  );
}
