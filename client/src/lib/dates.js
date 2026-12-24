import { addDays, addMonths, format, parseISO, subDays } from 'date-fns';
import { useEffect, useState } from 'react';

/** Today on this device, as YYYY-MM-DD. */
export const todayText = () => format(new Date(), 'yyyy-MM-dd');

/** Today's date, kept correct if the app stays open past midnight. */
export function useToday() {
  const [today, setToday] = useState(todayText);
  useEffect(() => {
    const update = () => setToday(todayText());
    const timer = setInterval(update, 60_000);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return today;
}

/** The `count` days ending on `today`, oldest first. */
export const daysUntil = (today, count) =>
  Array.from({ length: count }, (_, i) =>
    format(subDays(parseISO(today), count - 1 - i), 'yyyy-MM-dd'),
  );

export const plusDays = (day, count) => format(addDays(parseISO(day), count), 'yyyy-MM-dd');
/** The same day in another month, or that month's last day if it is shorter. */
export const plusMonths = (day, count) => format(addMonths(parseISO(day), count), 'yyyy-MM-dd');

/** Months are YYYY-MM. */
export const shiftMonth = (month, count) =>
  format(addMonths(parseISO(`${month}-01`), count), 'yyyy-MM');
/** The first and last days of a month. */
export const monthRange = (month) => ({
  from: `${month}-01`,
  to: plusDays(`${shiftMonth(month, 1)}-01`, -1),
});
export const formatMonth = (month, pattern = 'MMMM yyyy') =>
  format(parseISO(`${month}-01`), pattern);

export const weekdayOf = (day) => parseISO(day).getDay();
export const formatDay = (day, pattern = 'EEE d MMM') => format(parseISO(day), pattern);

/** "Today", "Tomorrow" or "Yesterday" where they apply, otherwise the date. */
export function describeDay(day, today) {
  const gap = Math.round((parseISO(day) - parseISO(today)) / 86_400_000);
  const names = { '-1': 'Yesterday', 0: 'Today', 1: 'Tomorrow' };
  if (names[gap]) return names[gap];
  return formatDay(day, day.slice(0, 4) === today.slice(0, 4) ? 'EEE d MMM' : 'd MMM yyyy');
}
