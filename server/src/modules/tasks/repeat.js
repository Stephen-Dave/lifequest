import { plusDays, plusMonths, plusWeeks } from '../../lib/dates.js';

const steps = { daily: plusDays, weekly: plusWeeks, monthly: plusMonths };

/** The first repeat after both the task's due date and today, so missed days never pile up. */
export function nextDueDate({ repeat, repeatFrom, dueDate }, today) {
  const step = steps[repeat];
  const after = dueDate > today ? dueDate : today;
  let count = 1;
  while (step(repeatFrom, count) <= after) count += 1;
  return step(repeatFrom, count);
}
