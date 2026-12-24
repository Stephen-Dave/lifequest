import { Outlet } from 'react-router';
import { Tabs } from '../../components/Tabs.jsx';

const tabs = [
  { to: '/learning', label: 'Library' },
  { to: '/learning/time', label: 'Time' },
];

export function LearningLayout() {
  return (
    <>
      <Tabs label="Learning" tabs={tabs} borderClass="border-area-learning" />
      <Outlet />
    </>
  );
}
