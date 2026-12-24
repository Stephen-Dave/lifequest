import {
  daysBetween,
  monthStart,
  plusDays,
  plusMonths,
  plusWeeks,
  weekday,
  weekStart,
} from '../../lib/dates.js';

const periodTypes = {
  weekly: { startOf: weekStart, step: plusWeeks, window: 12 },
  monthly: { startOf: monthStart, step: plusMonths, window: 12 },
};
const DAILY_WINDOW = 30;

/** Whether a daily habit is planned on a day. Weekly and monthly habits have no set days. */
export const isPlannedOn = (habit, day) =>
  habit.frequency === 'daily' && habit.daysOfWeek.includes(weekday(day));

/** Whether a habit belongs on today's list: planned, already done, or still short of its target. */
export function isForToday(habit, today) {
  if (habit.recentDates.includes(today)) return true;
  if (habit.frequency === 'daily') return isPlannedOn(habit, today);
  return habit.doneThisPeriod < habit.timesPerPeriod;
}

/** Planned habits and how many were done, for each day from one to another. */
export function summariseDays(habits, from, to) {
  return daysBetween(from, to).map((date) => {
    const planned = habits.filter(
      (habit) =>
        isPlannedOn(habit, date) && (habit.startDate <= date || habit.dates.includes(date)),
    );
    return {
      date,
      planned: planned.length,
      done: planned.filter((habit) => habit.dates.includes(date)).length,
    };
  });
}

/** The same, for the seven days ending today. */
export const weekSummary = (habits, today) =>
  summariseDays(
    habits.map((habit) => ({ ...habit, dates: habit.recentDates })),
    plusDays(today, -6),
    today,
  );

/**
 * Splits a habit's life into the periods it is judged on: each scheduled day, week or month.
 * An `open` period can still be met, or was already partly over when the habit began,
 * so missing it does not count against the user.
 */
function listPeriods(habit, done, today) {
  const first = [habit.startDate, ...done].reduce((a, b) => (a < b ? a : b));
  const periods = [];

  if (habit.frequency === 'daily') {
    for (let day = first; day <= today; day = plusDays(day, 1)) {
      if (isPlannedOn(habit, day)) {
        periods.push({ met: done.has(day), open: day === today });
      }
    }
    return periods;
  }

  const { startOf, step } = periodTypes[habit.frequency];
  const counts = new Map();
  for (const day of done) counts.set(startOf(day), (counts.get(startOf(day)) ?? 0) + 1);

  for (let start = startOf(first); start <= today; start = step(start, 1)) {
    periods.push({
      met: (counts.get(start) ?? 0) >= habit.timesPerPeriod,
      open: start === startOf(today) || (start === startOf(first) && start < first),
    });
  }
  return periods;
}

/** Streak and consistency for one habit, from the days it was done. */
export function habitStats(habit, dates, today) {
  const done = new Set(dates.filter((date) => date <= today));
  const periods = listPeriods(habit, done, today);

  let streak = 0;
  let bestStreak = 0;
  let run = 0;
  for (const { met } of periods) {
    run = met ? run + 1 : 0;
    bestStreak = Math.max(bestStreak, run);
  }
  const last = periods.at(-1);
  const settled = last && last.open && !last.met ? periods.slice(0, -1) : periods;
  for (let i = settled.length - 1; i >= 0 && settled[i].met; i -= 1) streak += 1;

  const window = periodTypes[habit.frequency]?.window ?? DAILY_WINDOW;
  const judged = periods.slice(-window).filter(({ met, open }) => met || !open);
  const consistency = judged.length
    ? Math.round((judged.filter(({ met }) => met).length / judged.length) * 100)
    : null;

  const startOf = periodTypes[habit.frequency]?.startOf;
  const doneThisPeriod = startOf
    ? [...done].filter((day) => startOf(day) === startOf(today)).length
    : Number(done.has(today));

  return { streak, bestStreak, consistency, doneThisPeriod };
}
