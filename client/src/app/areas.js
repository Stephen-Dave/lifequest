import { BookOpen, ChartLine, HeartPulse, ListChecks, Sun, Wallet } from 'lucide-react';

/** The six modules, in navigation order. `text` and `bar` are each area's colour. */
export const areas = [
  {
    path: '/',
    label: 'Today',
    icon: Sun,
    text: 'text-area-core',
    bar: 'bg-area-core',
    emptyTitle: 'Your day will come together here',
    empty: 'Tasks, habits and goal progress will appear once those modules are ready.',
  },
  {
    path: '/tasks',
    label: 'Tasks',
    pageTitle: 'Tasks and habits',
    icon: ListChecks,
    text: 'text-area-tasks',
    bar: 'bg-area-tasks',
    emptyTitle: 'Tasks and habits are next',
    empty:
      'Plan your days, build routines and work towards goals. This is the next module to be built.',
  },
  {
    path: '/learning',
    label: 'Learning',
    icon: BookOpen,
    text: 'text-area-learning',
    bar: 'bg-area-learning',
    emptyTitle: 'A home for what you are learning',
    empty: 'Books, courses, skills and music practice will be tracked here.',
  },
  {
    path: '/finance',
    label: 'Finance',
    icon: Wallet,
    text: 'text-area-finance',
    bar: 'bg-area-finance',
    emptyTitle: 'Your own record of money in and out',
    empty:
      'Income, expenses, budgets and savings goals in Kenyan Shillings, all entered by you. LifeQuest never connects to a bank or M-Pesa.',
  },
  {
    path: '/lifestyle',
    label: 'Lifestyle',
    icon: HeartPulse,
    text: 'text-area-lifestyle',
    bar: 'bg-area-lifestyle',
    emptyTitle: 'Space to notice how you are doing',
    empty: 'Sleep, movement, mood and journal entries will be kept here.',
  },
  {
    path: '/analytics',
    label: 'Analytics',
    icon: ChartLine,
    text: 'text-area-core',
    bar: 'bg-area-core',
    emptyTitle: 'Patterns appear with time',
    empty: 'Reports and trends will be drawn from what you record in the other areas.',
  },
];
