import { Outlet } from 'react-router';
import { Tabs } from '../../components/Tabs.jsx';

const tabs = [
  { to: '/lifestyle', label: 'Check-in' },
  { to: '/lifestyle/activities', label: 'Activities' },
  { to: '/lifestyle/journal', label: 'Journal' },
];

export function LifestyleLayout() {
  return (
    <>
      <Tabs label="Lifestyle" tabs={tabs} borderClass="border-area-lifestyle" />
      <Outlet />
    </>
  );
}
