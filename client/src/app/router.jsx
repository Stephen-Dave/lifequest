import { createBrowserRouter, Navigate, useNavigate } from 'react-router';
import { ErrorScreen, LoadingScreen } from '../components/StatusScreen.jsx';
import { SignedInOnly, SignedOutOnly } from '../features/auth/guards.jsx';
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { RegisterPage } from '../features/auth/RegisterPage.jsx';
import { Layout } from './Layout.jsx';

/** Loads a page's code the first time it is opened, so the app itself starts quickly. */
const page = (load, name) => async () => ({ Component: (await load())[name] });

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
    hydrateFallbackElement: <LoadingScreen />,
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
              {
                path: '/',
                lazy: page(
                  () => import('../features/dashboard/DashboardPage.jsx'),
                  'DashboardPage',
                ),
              },
              {
                path: '/tasks',
                lazy: page(() => import('../features/tasks/TasksLayout.jsx'), 'TasksLayout'),
                children: [
                  {
                    index: true,
                    lazy: page(() => import('../features/tasks/TasksPage.jsx'), 'TasksPage'),
                  },
                  {
                    path: 'habits',
                    lazy: page(() => import('../features/tasks/HabitsPage.jsx'), 'HabitsPage'),
                  },
                  {
                    path: 'goals',
                    lazy: page(() => import('../features/tasks/GoalsPage.jsx'), 'GoalsPage'),
                  },
                ],
              },
              {
                path: '/learning',
                lazy: page(
                  () => import('../features/learning/LearningLayout.jsx'),
                  'LearningLayout',
                ),
                children: [
                  {
                    index: true,
                    lazy: page(() => import('../features/learning/LibraryPage.jsx'), 'LibraryPage'),
                  },
                  {
                    path: 'time',
                    lazy: page(() => import('../features/learning/TimePage.jsx'), 'TimePage'),
                  },
                ],
              },
              {
                path: '/learning/items/:id',
                lazy: page(() => import('../features/learning/ItemPage.jsx'), 'ItemPage'),
              },
              {
                path: '/finance',
                lazy: page(() => import('../features/finance/FinanceLayout.jsx'), 'FinanceLayout'),
                children: [
                  {
                    index: true,
                    lazy: page(
                      () => import('../features/finance/OverviewPage.jsx'),
                      'OverviewPage',
                    ),
                  },
                  {
                    path: 'transactions',
                    lazy: page(
                      () => import('../features/finance/TransactionsPage.jsx'),
                      'TransactionsPage',
                    ),
                  },
                  {
                    path: 'budgets',
                    lazy: page(() => import('../features/finance/BudgetsPage.jsx'), 'BudgetsPage'),
                  },
                  {
                    path: 'savings',
                    lazy: page(() => import('../features/finance/SavingsPage.jsx'), 'SavingsPage'),
                  },
                ],
              },
              {
                path: '/finance/categories',
                element: <Navigate to="/settings/categories" replace />,
              },
              {
                path: '/lifestyle',
                lazy: page(
                  () => import('../features/lifestyle/LifestyleLayout.jsx'),
                  'LifestyleLayout',
                ),
                children: [
                  {
                    index: true,
                    lazy: page(
                      () => import('../features/lifestyle/CheckInPage.jsx'),
                      'CheckInPage',
                    ),
                  },
                  {
                    path: 'activities',
                    lazy: page(
                      () => import('../features/lifestyle/ActivitiesPage.jsx'),
                      'ActivitiesPage',
                    ),
                  },
                  {
                    path: 'journal',
                    lazy: page(
                      () => import('../features/lifestyle/JournalPage.jsx'),
                      'JournalPage',
                    ),
                  },
                ],
              },
              {
                path: '/entertainment',
                lazy: page(
                  () => import('../features/entertainment/EntertainmentPage.jsx'),
                  'EntertainmentPage',
                ),
              },
              {
                path: '/entertainment/items/:id',
                lazy: page(() => import('../features/entertainment/ItemPage.jsx'), 'ItemPage'),
              },
              {
                path: '/circle',
                lazy: page(() => import('../features/circle/CirclePage.jsx'), 'CirclePage'),
              },
              {
                path: '/circle/join/:token',
                lazy: page(() => import('../features/circle/JoinPage.jsx'), 'JoinPage'),
              },
              {
                path: '/circle/friends/:id',
                lazy: page(() => import('../features/circle/FriendLayout.jsx'), 'FriendLayout'),
                children: [
                  {
                    index: true,
                    lazy: page(() => import('../features/circle/ChatPage.jsx'), 'ChatPage'),
                  },
                  {
                    path: 'shared',
                    lazy: page(() => import('../features/circle/SharedPage.jsx'), 'SharedPage'),
                  },
                  {
                    path: 'sharing',
                    lazy: page(() => import('../features/circle/SharingPage.jsx'), 'SharingPage'),
                  },
                ],
              },
              {
                path: '/settings',
                lazy: page(
                  () => import('../features/settings/SettingsLayout.jsx'),
                  'SettingsLayout',
                ),
                children: [
                  {
                    index: true,
                    lazy: page(() => import('../features/settings/GeneralPage.jsx'), 'GeneralPage'),
                  },
                  {
                    path: 'categories',
                    lazy: page(
                      () => import('../features/settings/CategoriesPage.jsx'),
                      'CategoriesPage',
                    ),
                  },
                ],
              },
              {
                path: '/analytics',
                lazy: page(
                  () => import('../features/analytics/AnalyticsLayout.jsx'),
                  'AnalyticsLayout',
                ),
                children: [
                  {
                    index: true,
                    lazy: page(() => import('../features/analytics/ReportPage.jsx'), 'ReportPage'),
                  },
                  {
                    path: 'trends',
                    lazy: page(() => import('../features/analytics/TrendsPage.jsx'), 'TrendsPage'),
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
