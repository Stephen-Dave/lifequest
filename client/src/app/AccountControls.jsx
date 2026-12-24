import { LogOut, Settings } from 'lucide-react';
import { NavLink } from 'react-router';
import { Avatar } from '../components/Avatar.jsx';
import { Button } from '../components/Button.jsx';
import { FormError } from '../components/FormError.jsx';
import { useLogout, useUser } from '../features/auth/queries.js';

/** Who is signed in, the way to Settings, and logout. */
export function AccountControls({ onNavigate }) {
  const { data: user } = useUser();
  const logout = useLogout();

  return (
    <div className="space-y-4">
      <NavLink
        to="/settings"
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex min-h-11 items-center gap-3 rounded-control px-3 transition-colors ${
            isActive ? 'bg-raised font-semibold' : 'text-muted hover:bg-raised hover:text-ink'
          }`
        }
      >
        <Settings aria-hidden className="size-5" />
        Settings
      </NavLink>
      {user && (
        <div className="flex items-center gap-3 px-3">
          <Avatar {...user} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
        </div>
      )}
      <Button
        variant="quiet"
        className="w-full"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        <LogOut aria-hidden className="size-4" />
        Log out
      </Button>
      <FormError error={logout.error} />
    </div>
  );
}
