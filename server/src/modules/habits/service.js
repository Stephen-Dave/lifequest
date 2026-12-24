import mongoose from 'mongoose';
import { plusDays } from '../../lib/dates.js';
import { HttpError } from '../../middleware/errors.js';
import { Habit, HabitLog } from './models.js';
import { habitStats, isForToday, summariseDays, weekSummary } from './stats.js';

const HISTORY_DAYS = 35;

const toPublicHabit = (habit) => ({
  id: habit.id,
  name: habit.name,
  frequency: habit.frequency,
  daysOfWeek: [...habit.daysOfWeek],
  timesPerPeriod: habit.timesPerPeriod,
  routine: habit.routine,
  startDate: habit.startDate,
  archived: habit.archived,
});

async function findHabit(userId, id) {
  const habit = await Habit.findOne({ _id: id, userId });
  if (!habit) throw new HttpError(404, 'This habit no longer exists.');
  return habit;
}

/** Every habit with its streak, consistency and the recent days it was done. */
export async function listHabits(userId, today) {
  const [habits, logs] = await Promise.all([
    Habit.find({ userId }).sort({ createdAt: 1 }),
    HabitLog.find({ userId }).lean(),
  ]);
  const byHabit = Map.groupBy(logs, (log) => String(log.habitId));
  const since = plusDays(today, 1 - HISTORY_DAYS);

  return habits.map((habit) => {
    const dates = (byHabit.get(habit.id) ?? []).map((log) => log.date);
    return {
      ...toPublicHabit(habit),
      ...habitStats(habit, dates, today),
      recentDates: dates.filter((date) => date >= since && date <= today).sort(),
    };
  });
}

/** Habits for one day's list, and a summary of the week ending that day. */
export async function getHabitsForDay(userId, date) {
  const active = (await listHabits(userId, date)).filter((habit) => !habit.archived);
  return {
    today: active.filter((habit) => isForToday(habit, date)),
    week: weekSummary(active, date),
  };
}

/** Planned habits and how many were done on each day, leaving out archived habits. */
export async function getHabitDays(userId, from, to) {
  const [habits, logs] = await Promise.all([
    Habit.find({ userId, archived: false }),
    HabitLog.find({ userId, date: mongoose.trusted({ $gte: from, $lte: to }) }).lean(),
  ]);
  const byHabit = Map.groupBy(logs, (log) => String(log.habitId));
  const withDates = habits.map((habit) => ({
    ...toPublicHabit(habit),
    dates: (byHabit.get(habit.id) ?? []).map((log) => log.date),
  }));
  return summariseDays(withDates, from, to);
}

export async function createHabit(userId, values) {
  return toPublicHabit(await Habit.create({ ...values, userId }));
}

export async function updateHabit(userId, id, values) {
  const habit = await findHabit(userId, id);
  await habit.set(values).save();
  return toPublicHabit(habit);
}

/** Marks a day as done. Repeating the call changes nothing. */
export async function logHabit(userId, id, date) {
  const habit = await findHabit(userId, id);
  const log = { userId, habitId: habit._id, date };
  await HabitLog.updateOne(log, log, { upsert: true });
}

export async function unlogHabit(userId, id, date) {
  const habit = await findHabit(userId, id);
  await HabitLog.deleteOne({ userId, habitId: habit._id, date });
}
