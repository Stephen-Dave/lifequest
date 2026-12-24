import { formatMinutes } from '../../lib/minutes.js';
import { formatKsh } from '../../lib/money.js';

const compact = new Intl.NumberFormat('en-KE', { notation: 'compact', maximumFractionDigits: 1 });
const minutes = {
  format: (value) => formatMinutes(Math.round(value)),
  axis: (value) => `${compact.format(value / 60)} h`,
};
// Only the axis is rounded to shillings.
const money = { format: formatKsh, axis: (cents) => compact.format(cents / 100) };
const count = { format: String, axis: String, isWhole: true };
const outOfFive = {
  format: (value) => `${value} of 5`,
  axis: String,
  domain: [0, 5],
  ticks: [0, 1, 2, 3, 4, 5],
};

/** What can be followed over time. `area` names the colour it is drawn in. */
export const metrics = {
  learningMinutes: { label: 'Time learning', area: 'learning', ...minutes },
  tasksDone: { label: 'Tasks finished', area: 'tasks', ...count },
  habitShare: {
    label: 'Planned habits done',
    area: 'tasks',
    format: (value) => `${value}%`,
    axis: (value) => `${value}%`,
    domain: [0, 100],
  },
  sleepMinutes: { label: 'Sleep a night', area: 'lifestyle', ...minutes },
  mood: { label: 'Mood', area: 'lifestyle', ...outOfFive },
  energy: { label: 'Energy', area: 'lifestyle', ...outOfFive },
  exerciseMinutes: { label: 'Exercise', area: 'lifestyle', ...minutes },
  screenMinutes: { label: 'Screen time a day', area: 'lifestyle', ...minutes },
  expenses: { label: 'Money out', area: 'finance', ...money },
  income: { label: 'Money in', area: 'finance', ...money },
  saved: { label: 'Set aside', area: 'finance', ...money },
};
