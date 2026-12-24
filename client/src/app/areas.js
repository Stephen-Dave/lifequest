import {
  BookOpen,
  ChartLine,
  Clapperboard,
  HeartPulse,
  ListChecks,
  Sun,
  UsersRound,
  Wallet,
} from 'lucide-react';

/** The modules, in navigation order. `text` and `bar` are each area's colour. */
export const areas = [
  {
    path: '/',
    label: 'Today',
    icon: Sun,
    text: 'text-area-core',
    bar: 'bg-area-core',
  },
  {
    path: '/tasks',
    label: 'Tasks',
    icon: ListChecks,
    text: 'text-area-tasks',
    bar: 'bg-area-tasks',
  },
  {
    path: '/learning',
    label: 'Learning',
    icon: BookOpen,
    text: 'text-area-learning',
    bar: 'bg-area-learning',
  },
  {
    path: '/finance',
    label: 'Finance',
    icon: Wallet,
    text: 'text-area-finance',
    bar: 'bg-area-finance',
  },
  {
    path: '/lifestyle',
    label: 'Lifestyle',
    icon: HeartPulse,
    text: 'text-area-lifestyle',
    bar: 'bg-area-lifestyle',
  },
  {
    path: '/entertainment',
    label: 'Entertainment',
    icon: Clapperboard,
    text: 'text-area-entertainment',
    bar: 'bg-area-entertainment',
  },
  {
    path: '/circle',
    label: 'Circle',
    icon: UsersRound,
    text: 'text-area-core',
    bar: 'bg-area-core',
  },
  {
    path: '/analytics',
    label: 'Analytics',
    icon: ChartLine,
    text: 'text-area-core',
    bar: 'bg-area-core',
  },
];
