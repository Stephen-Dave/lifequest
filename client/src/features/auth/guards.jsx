import { Navigate, Outlet, useLocation } from 'react-router';
import { ErrorScreen, LoadingScreen } from '../../components/StatusScreen.jsx';
import { readInvite } from './invite.js';
import { useUser } from './queries.js';

function UserGate({ children }) {
  const { data: user, isPending, error, refetch } = useUser();
  if (isPending) return <LoadingScreen />;
  if (error && user === undefined) {
    return (
      <ErrorScreen
        title="LifeQuest could not open"
        message={error.message}
        actionLabel="Try again"
        onAction={() => refetch()}
      />
    );
  }
  return children(user);
}

export function SignedInOnly() {
  const { pathname } = useLocation();
  // Someone opening an invite link comes back to it after logging in or signing up.
  const state = readInvite(pathname) ? { invitePath: pathname } : undefined;
  return (
    <UserGate>
      {(user) => (user ? <Outlet /> : <Navigate to="/login" replace state={state} />)}
    </UserGate>
  );
}

export function SignedOutOnly() {
  const next = useLocation().state?.invitePath ?? '/';
  return <UserGate>{(user) => (user ? <Navigate to={next} replace /> : <Outlet />)}</UserGate>;
}
