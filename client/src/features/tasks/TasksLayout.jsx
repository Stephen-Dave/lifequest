import { Outlet } from 'react-router';
import { Tabs } from '../../components/Tabs.jsx';

const tabs = [
  { to: '/tasks', label: 'Tasks' },
  { to: '/tasks/habits', label: 'Habits' },
  { to: '/tasks/goals', label: 'Goals' },
];

export function TasksLayout() {
  return (
    <>
      <Tabs label="Tasks, habits and goals" tabs={tabs} borderClass="border-area-tasks" />
      <Outlet />
    </>
  );
}
