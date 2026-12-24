import { monthStart, plusDays, plusMonths, weekStart } from '../../lib/dates.js';

const periods = {
  day: { startOf: (day) => day, shift: plusDays },
  week: { startOf: weekStart, shift: (day, count) => plusDays(day, count * 7) },
  month: { startOf: monthStart, shift: plusMonths },
};
export const PERIODS = Object.keys(periods);

/** The period containing `date`. One that is not over stops at `today`. */
export function findPeriod(period, date, today) {
  const { startOf, shift } = periods[period];
  const from = startOf(date);
  const end = plusDays(shift(from, 1), -1);
  return { from, to: end < today ? end : today, end };
}
