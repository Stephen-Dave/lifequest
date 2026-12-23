import { LogOut, Monitor, Moon, Sun } from 'lucide-react';
import { Button } from '../components/Button.jsx';
import { useLogout, useUser } from '../features/auth/queries.js';
import { useTheme } from './theme.js';

const themes = [
  { value: 'system', label: 'Match device', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

/** Theme choice, who is signed in, and logout. `name` keeps the radio groups separate. */
export function AccountControls({ name }) {
  const [theme, chooseTheme] = useTheme();
  const { data: user } = useUser();
  const logout = useLogout();

  return (
    <div className="space-y-4">
      <fieldset className="flex rounded-control bg-raised p-1">
        <legend className="sr-only">Theme</legend>
        {themes.map(({ value, label, icon: Icon }) => (
          <label
            key={value}
            title={label}
            className="flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-md text-muted transition-colors has-checked:bg-surface has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={theme === value}
              onChange={() => chooseTheme(value)}
              className="sr-only"
            />
            <Icon aria-hidden className="size-4" />
            <span className="sr-only">{label}</span>
          </label>
        ))}
      </fieldset>
      <div>
        <p className="truncate font-semibold">{user?.name}</p>
        <p className="truncate text-sm text-muted">{user?.email}</p>
      </div>
      <Button
        variant="quiet"
        className="w-full"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        <LogOut aria-hidden className="size-4" />
        Log out
      </Button>
      {logout.error && (
        <p role="alert" className="text-sm text-danger">
          {logout.error.message}
        </p>
      )}
    </div>
  );
}
