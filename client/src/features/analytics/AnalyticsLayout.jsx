import { Outlet } from 'react-router';
import { Tabs } from '../../components/Tabs.jsx';

const tabs = [
  { to: '/analytics', label: 'Report' },
  { to: '/analytics/trends', label: 'Trends' },
];

export function AnalyticsLayout() {
  return (
    <>
      <Tabs label="Analytics" tabs={tabs} borderClass="border-area-core" />
      <Outlet />
    </>
  );
}
