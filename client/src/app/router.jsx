import { createBrowserRouter, useNavigate } from 'react-router';
import { ErrorScreen } from '../components/StatusScreen.jsx';
import { SignedInOnly, SignedOutOnly } from '../features/auth/guards.jsx';
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { RegisterPage } from '../features/auth/RegisterPage.jsx';
import { DashboardPage } from '../features/dashboard/DashboardPage.jsx';
import { GoalsPage } from '../features/tasks/GoalsPage.jsx';
import { HabitsPage } from '../features/tasks/HabitsPage.jsx';
import { TasksLayout } from '../features/tasks/TasksLayout.jsx';
import { TasksPage } from '../features/tasks/TasksPage.jsx';
import { AreaPlaceholder } from './AreaPlaceholder.jsx';
import { areas } from './areas.js';
import { Layout } from './Layout.jsx';

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <ErrorScreen
      title="This page does not exist"
      message="The link may be old or mistyped."
      actionLabel="Go to Today"
      onAction={() => navigate('/')}
    />
  );
}

function CrashPage() {
  return (
    <ErrorScreen
      title="This page stopped working"
      message="Your saved records are not affected. Reloading usually fixes it."
      actionLabel="Reload"
      onAction={() => window.location.reload()}
    />
  );
}

export const router = createBrowserRouter([
  {
    errorElement: <CrashPage />,
    children: [
      {
        element: <SignedOutOnly />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      {
        element: <SignedInOnly />,
        children: [
          {
            element: <Layout />,
            children: [
              { path: '/', element: <DashboardPage /> },
              {
                path: '/tasks',
                element: <TasksLayout />,
                children: [
                  { index: true, element: <TasksPage /> },
                  { path: 'habits', element: <HabitsPage /> },
                  { path: 'goals', element: <GoalsPage /> },
                ],
              },
              ...areas
                .filter((area) => area.empty)
                .map((area) => ({ path: area.path, element: <AreaPlaceholder area={area} /> })),
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
