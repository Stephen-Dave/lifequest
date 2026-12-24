import { Menu, Plus, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { NavLink, Outlet, ScrollRestoration } from 'react-router';
import { Button } from '../components/Button.jsx';
import { Logo } from '../components/Logo.jsx';
import { AccountControls } from './AccountControls.jsx';
import { useUnreadCount } from '../features/circle/queries.js';
import { areas } from './areas.js';
import { QuickAdd } from './QuickAdd.jsx';

// Today and Tasks, then the Add button, then Learning. The rest are under More.
const beforeAdd = areas.slice(0, 2);
const afterAdd = areas.slice(2, 3);
const inPhoneMenu = areas.slice(3);

const barItem = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs';

/** How many messages are waiting, beside the Circle link. */
function UnreadBadge() {
  const count = useUnreadCount();
  if (count === 0) return null;
  return (
    <span className="ml-auto rounded-full bg-primary px-2 text-sm font-semibold text-on-primary">
      {count > 99 ? '99+' : count}
      <span className="sr-only"> unread</span>
    </span>
  );
}

function SideLink({ area, onClick }) {
  const Icon = area.icon;
  return (
    <NavLink
      to={area.path}
      end={area.path === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-control px-3 transition-colors ${
          isActive ? 'bg-raised font-semibold' : 'text-muted hover:bg-raised hover:text-ink'
        }`
      }
    >
      <Icon aria-hidden className={`size-5 ${area.text}`} />
      {area.label}
      {area.path === '/circle' && <UnreadBadge />}
    </NavLink>
  );
}

function BarLink({ area }) {
  return (
    <NavLink
      to={area.path}
      end={area.path === '/'}
      className={({ isActive }) =>
        `${barItem} relative ${isActive ? 'font-semibold' : 'text-muted'}`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className={`absolute top-0 h-0.5 w-10 rounded-full ${area.bar}`} />}
          <area.icon aria-hidden className={`size-5 ${isActive ? area.text : ''}`} />
          {area.label}
        </>
      )}
    </NavLink>
  );
}

function PhoneBar({ onAdd }) {
  const menu = useRef(null);
  const closeMenu = () => menu.current.close();
  const hasUnread = useUnreadCount() > 0;

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {beforeAdd.map((area) => (
          <BarLink key={area.path} area={area} />
        ))}
        <button type="button" aria-haspopup="dialog" className={barItem} onClick={onAdd}>
          <span className="grid h-7 w-11 place-items-center rounded-full bg-primary text-on-primary">
            <Plus aria-hidden className="size-5" />
          </span>
          Add
        </button>
        {afterAdd.map((area) => (
          <BarLink key={area.path} area={area} />
        ))}
        <button
          type="button"
          aria-haspopup="dialog"
          className={`${barItem} relative text-muted`}
          onClick={() => menu.current.showModal()}
        >
          <Menu aria-hidden className="size-5" />
          {hasUnread && (
            <span className="absolute top-2 left-[calc(50%+0.625rem)] size-2.5 rounded-full bg-primary" />
          )}
          More
          {hasUnread && <span className="sr-only">, unread messages</span>}
        </button>
      </nav>

      <dialog
        ref={menu}
        aria-label="More"
        // A click on the dialog element itself is a click on the backdrop.
        onClick={(event) => event.target === menu.current && closeMenu()}
        className="mx-auto mt-auto mb-0 w-full max-w-lg rounded-t-card bg-surface text-ink backdrop:bg-black/50 lg:hidden"
      >
        <div className="p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="pl-3 text-lg font-semibold">More</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={closeMenu}
              className="grid size-11 place-items-center rounded-control hover:bg-raised"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          {inPhoneMenu.map((area) => (
            <SideLink key={area.path} area={area} onClick={closeMenu} />
          ))}
          <div className="mt-4 border-t border-line pt-4">
            <AccountControls onNavigate={closeMenu} />
          </div>
        </div>
      </dialog>
    </>
  );
}

export function Layout() {
  const [isAdding, setIsAdding] = useState(false);
  const startAdding = () => setIsAdding(true);

  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <a
        href="#content"
        className="sr-only z-20 rounded-control bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-surface p-4 lg:flex">
        <div className="px-2 pt-2 pb-6">
          <Logo />
        </div>
        <Button onClick={startAdding} className="mb-4">
          <Plus aria-hidden className="size-5" />
          Add
        </Button>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1">
          {areas.map((area) => (
            <SideLink key={area.path} area={area} />
          ))}
        </nav>
        <AccountControls />
      </aside>
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl p-4 pb-24 outline-none sm:p-8 sm:pb-28 lg:p-10"
      >
        <Outlet />
      </main>
      <PhoneBar onAdd={startAdding} />
      <QuickAdd isOpen={isAdding} onClose={() => setIsAdding(false)} />
      <ScrollRestoration />
    </div>
  );
}
