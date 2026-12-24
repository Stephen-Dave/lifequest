import { statuses as entertainmentStatuses } from '../entertainment/kinds.js';
import { statuses as learningStatuses } from '../learning/kinds.js';

const units = { daily: 'day', weekly: 'week', monthly: 'month' };

const describeStreak = ({ streak, frequency }) => {
  if (streak === 0) return 'No streak just now';
  return `${streak} ${units[frequency]}${streak === 1 ? '' : 's'} in a row`;
};

/**
 * What can be shared, in the order it is listed. `sees` tells the owner what a friend is shown.
 * `describe` is the line shown under the title.
 */
export const kinds = {
  learning: {
    label: 'Learning',
    sees: 'Title, author and progress',
    dot: 'bg-area-learning',
    describe: ({ status }) => learningStatuses[status],
  },
  habit: {
    label: 'Habits',
    sees: 'Name and current streak',
    dot: 'bg-area-tasks',
    describe: describeStreak,
  },
  goal: {
    label: 'Goals',
    sees: 'Title and percentage reached',
    dot: 'bg-area-tasks',
    describe: ({ status }) => (status === 'done' ? 'Reached' : 'In progress'),
  },
  savings: {
    label: 'Savings',
    sees: 'Name and percentage saved, never the amounts',
    dot: 'bg-area-finance',
    describe: ({ progress }) => (progress === 100 ? 'Fully saved' : 'Saving up'),
  },
  entertainment: {
    label: 'Entertainment',
    sees: 'Title, progress and rating',
    dot: 'bg-area-entertainment',
    describe: ({ status }) => entertainmentStatuses[status],
  },
};

/** Splits records into the kinds that have any, in order. */
export const groupByKind = (records) =>
  Object.entries(kinds)
    .map(([kind, details]) => ({
      kind,
      ...details,
      records: records.filter((record) => record.kind === kind),
    }))
    .filter((group) => group.records.length > 0);
