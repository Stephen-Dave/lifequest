import { useSearchParams } from 'react-router';
import { formatMonth, shiftMonth, useToday } from '../../lib/dates.js';

/** The month in the address, or this month, with the props that `PeriodNav` needs. */
export function useMonth() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const current = today.slice(0, 7);
  const asked = params.get('month');
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(asked ?? '') ? asked : current;
  const go = (next) => setParams(next === current ? {} : { month: next });

  return {
    today,
    month,
    // A new entry belongs to the month on screen.
    entryDate: month === current ? today : `${month}-01`,
    nav: {
      unit: 'month',
      title: month === current ? 'This month' : formatMonth(month),
      onPrevious: () => go(shiftMonth(month, -1)),
      // One month ahead, so next month's budgets can be planned.
      onNext: month <= current ? () => go(shiftMonth(month, 1)) : undefined,
    },
  };
}
