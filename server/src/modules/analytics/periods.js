import { monthStart, plusDays, plusMonths, weekStart } from '../../lib/dates.js';

const periods = {
  day: { startOf: (day) => day, shift: plusDays },
  week: { startOf: weekStart, shift: (day, count) => plusDays(day, count * 7) },
  month: { startOf: monthStart, shift: plusMonths },
};
export const PERIODS = Object.keys(periods);

const earliest = (a, b) => (a < b ? a : b);

/**
 * The period containing `date`, and the one before it to compare with. A period that is not over
 * stops at `today`, and is compared with the same number of days, so the comparison is fair.
 */
export function findPeriod(period, date, today) {
  const { startOf, shift } = periods[period];
  const from = startOf(date);
  const end = plusDays(shift(from, 1), -1);
  const to = earliest(end, today);
  const previousFrom = shift(from, -1);
  const previousEnd = plusDays(from, -1);
  const isPartial = to < end;
  let previousTo = previousEnd;
  if (isPartial) {
    const daysIn = Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
    previousTo = earliest(plusDays(previousFrom, daysIn), previousEnd);
  }
  return { from, to, end, isPartial, previous: { from: previousFrom, to: previousTo } };
}
