import { daysBetween, plusDays, weekStart } from '../../lib/dates.js';
import { listFinishDates } from '../entertainment/service.js';
import { listAmounts } from '../finance/service.js';
import { listGoals } from '../goals/service.js';
import { getHabitDays } from '../habits/service.js';
import { listSessionTimes } from '../learning/service.js';
import { average, listActivities, listDays } from '../lifestyle/service.js';
import { listCompletionDates } from '../tasks/service.js';
import { findInsights } from './insights.js';
import { findPeriod } from './periods.js';

const PATTERN_DAYS = 56;
const TREND_WEEKS = 12;

const sum = (records, field) => records.reduce((total, record) => total + record[field], 0);
const byDate = (records) => Map.groupBy(records, (record) => record.date);

/** Everything recorded on each day of a period, gathered from the other modules. */
async function gatherDays(userId, from, to) {
  const [tasks, habits, sessions, amounts, checkIns, { activities }, finished] = await Promise.all([
    listCompletionDates(userId, from, to),
    getHabitDays(userId, from, to),
    listSessionTimes(userId, from, to),
    listAmounts(userId, from, to),
    listDays(userId, from, to),
    listActivities(userId, from, to),
    listFinishDates(userId, from, to),
  ]);
  const [habitsOn, sessionsOn, amountsOn, checkInsOn, activitiesOn] = [
    habits,
    sessions,
    amounts,
    checkIns,
    activities,
  ].map(byDate);

  return daysBetween(from, to).map((date) => {
    const habit = habitsOn.get(date)[0];
    const checkIn = checkInsOn.get(date)?.[0];
    const money = (type) =>
      sum(
        (amountsOn.get(date) ?? []).filter((amount) => amount.type === type),
        'amount',
      );
    const active = (kind) =>
      sum(
        (activitiesOn.get(date) ?? []).filter((activity) => activity.kind === kind),
        'minutes',
      );
    return {
      date,
      tasksDone: tasks.filter((day) => day === date).length,
      habitsPlanned: habit.planned,
      habitsDone: habit.done,
      learningMinutes: sum(sessionsOn.get(date) ?? [], 'minutes'),
      income: money('income'),
      expenses: money('expense'),
      saved: money('saving'),
      mood: checkIn?.mood ?? null,
      energy: checkIn?.energy ?? null,
      sleepMinutes: checkIn?.sleepMinutes ?? null,
      screenMinutes: checkIn?.screenMinutes ?? null,
      exerciseMinutes: active('exercise'),
      recreationMinutes: active('recreation'),
      finished: finished.filter((day) => day === date).length,
    };
  });
}

const TOTALS = [
  'tasksDone',
  'habitsPlanned',
  'habitsDone',
  'learningMinutes',
  'income',
  'expenses',
  'saved',
  'exerciseMinutes',
  'recreationMinutes',
  'finished',
];
const AVERAGES = ['mood', 'energy', 'sleepMinutes', 'screenMinutes'];

/** Totals over some days, and averages of the check-ins that have a value. */
export function summarise(days) {
  const totals = Object.fromEntries(TOTALS.map((field) => [field, sum(days, field)]));
  return {
    ...totals,
    habitShare: totals.habitsPlanned
      ? Math.round((totals.habitsDone / totals.habitsPlanned) * 100)
      : null,
    ...Object.fromEntries(AVERAGES.map((field) => [field, average(days, field)])),
  };
}

const hasRecords = (day) =>
  [...TOTALS, ...AVERAGES].some((field) => field !== 'habitsPlanned' && day[field]);

/** One day, week or month beside the one before it. */
export async function getReport(userId, { period, date, today }) {
  const { previous, ...range } = findPeriod(period, date, today);
  const patternFrom = plusDays(range.to, 1 - PATTERN_DAYS);
  const [recent, goals] = await Promise.all([
    gatherDays(userId, patternFrom < previous.from ? patternFrom : previous.from, range.to),
    listGoals(userId),
  ]);
  const within = ({ from, to }) => recent.filter((day) => day.date >= from && day.date <= to);
  const days = within(range);
  const [now, before] = [summarise(days), summarise(within(previous))];
  return {
    period,
    ...range,
    hasRecords: days.some(hasRecords),
    now,
    before,
    // Goals have no finish date, so these are for all time.
    goals: { done: goals.filter((goal) => goal.status === 'done').length, total: goals.length },
    days,
    // One day is too little to call anything a pattern.
    insights: period === 'day' ? [] : findInsights(now, before, recent.slice(-PATTERN_DAYS)),
  };
}

/** The twelve weeks ending with this one, each summed up. This week stops at `today`. */
export async function getTrends(userId, today) {
  const from = plusDays(weekStart(today), -7 * (TREND_WEEKS - 1));
  const weeks = Map.groupBy(await gatherDays(userId, from, today), (day) => weekStart(day.date));
  return [...weeks].map(([start, days]) => ({ start, ...summarise(days) }));
}
