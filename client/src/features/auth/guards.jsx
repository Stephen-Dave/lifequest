import { Navigate, Outlet } from 'react-router';
import { ErrorScreen, LoadingScreen } from '../../components/StatusScreen.jsx';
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
  return <UserGate>{(user) => (user ? <Outlet /> : <Navigate to="/login" replace />)}</UserGate>;
}

export function SignedOutOnly() {
  return <UserGate>{(user) => (user ? <Navigate to="/" replace /> : <Outlet />)}</UserGate>;
}
