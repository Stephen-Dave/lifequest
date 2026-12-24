import { createBrowserRouter, Navigate, useNavigate } from 'react-router';
import { ErrorScreen } from '../components/StatusScreen.jsx';
import { AnalyticsLayout } from '../features/analytics/AnalyticsLayout.jsx';
import { ReportPage } from '../features/analytics/ReportPage.jsx';
import { TrendsPage } from '../features/analytics/TrendsPage.jsx';
import { SignedInOnly, SignedOutOnly } from '../features/auth/guards.jsx';
import { LoginPage } from '../features/auth/LoginPage.jsx';
import { RegisterPage } from '../features/auth/RegisterPage.jsx';
import { ChatPage } from '../features/circle/ChatPage.jsx';
import { CirclePage } from '../features/circle/CirclePage.jsx';
import { FriendLayout } from '../features/circle/FriendLayout.jsx';
import { JoinPage } from '../features/circle/JoinPage.jsx';
import { SharedPage } from '../features/circle/SharedPage.jsx';
import { SharingPage } from '../features/circle/SharingPage.jsx';
import { DashboardPage } from '../features/dashboard/DashboardPage.jsx';
import { EntertainmentPage } from '../features/entertainment/EntertainmentPage.jsx';
import { ItemPage as EntertainmentItemPage } from '../features/entertainment/ItemPage.jsx';
import { BudgetsPage } from '../features/finance/BudgetsPage.jsx';
import { FinanceLayout } from '../features/finance/FinanceLayout.jsx';
import { OverviewPage } from '../features/finance/OverviewPage.jsx';
import { SavingsPage } from '../features/finance/SavingsPage.jsx';
import { TransactionsPage } from '../features/finance/TransactionsPage.jsx';
import { ItemPage } from '../features/learning/ItemPage.jsx';
import { LearningLayout } from '../features/learning/LearningLayout.jsx';
import { LibraryPage } from '../features/learning/LibraryPage.jsx';
import { TimePage } from '../features/learning/TimePage.jsx';
import { ActivitiesPage } from '../features/lifestyle/ActivitiesPage.jsx';
import { CheckInPage } from '../features/lifestyle/CheckInPage.jsx';
import { JournalPage } from '../features/lifestyle/JournalPage.jsx';
import { LifestyleLayout } from '../features/lifestyle/LifestyleLayout.jsx';
import { CategoriesPage } from '../features/settings/CategoriesPage.jsx';
import { GeneralPage } from '../features/settings/GeneralPage.jsx';
import { SettingsLayout } from '../features/settings/SettingsLayout.jsx';
import { GoalsPage } from '../features/tasks/GoalsPage.jsx';
import { HabitsPage } from '../features/tasks/HabitsPage.jsx';
import { TasksLayout } from '../features/tasks/TasksLayout.jsx';
import { TasksPage } from '../features/tasks/TasksPage.jsx';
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
              {
                path: '/learning',
                element: <LearningLayout />,
                children: [
                  { index: true, element: <LibraryPage /> },
                  { path: 'time', element: <TimePage /> },
                ],
              },
              { path: '/learning/items/:id', element: <ItemPage /> },
              {
                path: '/finance',
                element: <FinanceLayout />,
                children: [
                  { index: true, element: <OverviewPage /> },
                  { path: 'transactions', element: <TransactionsPage /> },
                  { path: 'budgets', element: <BudgetsPage /> },
                  { path: 'savings', element: <SavingsPage /> },
                ],
              },
              {
                path: '/finance/categories',
                element: <Navigate to="/settings/categories" replace />,
              },
              {
                path: '/lifestyle',
                element: <LifestyleLayout />,
                children: [
                  { index: true, element: <CheckInPage /> },
                  { path: 'activities', element: <ActivitiesPage /> },
                  { path: 'journal', element: <JournalPage /> },
                ],
              },
              { path: '/entertainment', element: <EntertainmentPage /> },
              { path: '/entertainment/items/:id', element: <EntertainmentItemPage /> },
              { path: '/circle', element: <CirclePage /> },
              { path: '/circle/join/:token', element: <JoinPage /> },
              {
                path: '/circle/friends/:id',
                element: <FriendLayout />,
                children: [
                  { index: true, element: <ChatPage /> },
                  { path: 'shared', element: <SharedPage /> },
                  { path: 'sharing', element: <SharingPage /> },
                ],
              },
              {
                path: '/settings',
                element: <SettingsLayout />,
                children: [
                  { index: true, element: <GeneralPage /> },
                  { path: 'categories', element: <CategoriesPage /> },
                ],
              },
              {
                path: '/analytics',
                element: <AnalyticsLayout />,
                children: [
                  { index: true, element: <ReportPage /> },
                  { path: 'trends', element: <TrendsPage /> },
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
