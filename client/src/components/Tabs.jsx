import { NavLink } from 'react-router';

/** Links between the pages of one area. `borderClass` is the area's border colour. */
export function Tabs({ label, tabs, borderClass }) {
  return (
    <nav
      aria-label={label}
      className="mb-6 flex gap-5 overflow-x-auto overflow-y-hidden border-b border-line"
    >
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className={({ isActive }) =>
            `-mb-px flex min-h-11 items-center border-b-2 transition-colors ${
              isActive
                ? `${borderClass} font-semibold`
                : 'border-transparent text-muted hover:text-ink'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
