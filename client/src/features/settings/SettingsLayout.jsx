import { Outlet } from 'react-router';
import { Tabs } from '../../components/Tabs.jsx';

const tabs = [
  { to: '/settings', label: 'General' },
  { to: '/settings/categories', label: 'Categories' },
];

export function SettingsLayout() {
  return (
    <div className="max-w-3xl">
      <Tabs label="Settings" tabs={tabs} borderClass="border-primary" />
      <Outlet />
    </div>
  );
}
