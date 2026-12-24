import { NavLink, Outlet } from 'react-router';

const tabs = [
  { to: '/tasks', label: 'Tasks' },
  { to: '/tasks/habits', label: 'Habits' },
  { to: '/tasks/goals', label: 'Goals' },
];

export function TasksLayout() {
  return (
    <>
      <nav aria-label="Tasks, habits and goals" className="mb-6 flex gap-6 border-b border-line">
        {tabs.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `-mb-px flex min-h-11 items-center border-b-2 transition-colors ${
                isActive
                  ? 'border-area-tasks font-semibold'
                  : 'border-transparent text-muted hover:text-ink'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  );
}
