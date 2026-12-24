import mongoose from 'mongoose';
import { plusDays, weekStart } from '../../lib/dates.js';
import { toPublicRichText } from '../../lib/richText.js';
import { HttpError } from '../../middleware/errors.js';
import { Activity, DailyLog, JournalEntry } from './models.js';

const between = (from, to) => mongoose.trusted({ $gte: from, $lte: to });
const newestFirst = { date: -1, createdAt: -1 };

async function findOwn(Model, userId, id, name) {
  const record = await Model.findOne({ _id: id, userId });
  if (!record) throw new HttpError(404, `This ${name} no longer exists.`);
  return record;
}

/* Daily check-ins */

const minuteOfDay = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** How long someone slept, from their times if they gave them. Works across midnight. */
function sleepLength({ bedTime, wakeTime, sleepMinutes }) {
  if (!bedTime || !wakeTime) return sleepMinutes ?? null;
  return (minuteOfDay(wakeTime) - minuteOfDay(bedTime) + 1440) % 1440;
}

const toPublicDay = (date, log) => ({
  date,
  mood: log?.mood ?? null,
  energy: log?.energy ?? null,
  bedTime: log?.bedTime ?? null,
  wakeTime: log?.wakeTime ?? null,
  sleepMinutes: log ? sleepLength(log) : null,
  sleepQuality: log?.sleepQuality ?? null,
  screenMinutes: log?.screenMinutes ?? null,
});

/** The days with a check-in, oldest first. */
export async function listDays(userId, from, to) {
  const logs = await DailyLog.find({ userId, date: between(from, to) }).sort({ date: 1 });
  return logs.map((log) => toPublicDay(log.date, log));
}

/** One day's check-in, which is all nulls if there is none. */
export async function getDay(userId, date) {
  return toPublicDay(date, await DailyLog.findOne({ userId, date }));
}

export async function saveDay(userId, date, values) {
  const log = await DailyLog.findOneAndUpdate(
    { userId, date },
    { $set: values },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );
  return toPublicDay(date, log);
}

/** The average of the days that have a value, to one decimal place, or null if none do. */
export function average(days, field) {
  const values = days.map((day) => day[field]).filter((value) => value !== null);
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

const sumMinutes = (activities, kind) =>
  activities
    .filter((activity) => activity.kind === kind)
    .reduce((sum, { minutes }) => sum + minutes, 0);

/** The Monday-to-Sunday week containing `date`, with averages over the days checked in. */
export async function getWeek(userId, date) {
  const start = weekStart(date);
  const end = plusDays(start, 6);
  const [logged, activities] = await Promise.all([
    listDays(userId, start, end),
    Activity.find({ userId, date: between(start, end) }),
  ]);
  return {
    start,
    days: Array.from({ length: 7 }, (_, i) => {
      const day = plusDays(start, i);
      return logged.find((entry) => entry.date === day) ?? toPublicDay(day);
    }),
    averages: {
      mood: average(logged, 'mood'),
      energy: average(logged, 'energy'),
      sleepMinutes: average(logged, 'sleepMinutes'),
      screenMinutes: average(logged, 'screenMinutes'),
    },
    exerciseMinutes: sumMinutes(activities, 'exercise'),
    recreationMinutes: sumMinutes(activities, 'recreation'),
  };
}

/* Activities */

const toPublicActivity = ({ id, date, kind, name, minutes }) => ({ id, date, kind, name, minutes });

/** Activities in a period, newest first, with the time spent on each kind. */
export async function listActivities(userId, from, to) {
  const found = await Activity.find({ userId, date: between(from, to) }).sort(newestFirst);
  return {
    exerciseMinutes: sumMinutes(found, 'exercise'),
    recreationMinutes: sumMinutes(found, 'recreation'),
    activities: found.map(toPublicActivity),
  };
}

export async function createActivity(userId, values) {
  return toPublicActivity(await Activity.create({ ...values, userId }));
}

export async function updateActivity(userId, id, values) {
  const activity = await findOwn(Activity, userId, id, 'activity');
  return toPublicActivity(await activity.set(values).save());
}

export async function deleteActivity(userId, id) {
  await (await findOwn(Activity, userId, id, 'activity')).deleteOne();
}

/* Journal */

const toPublicEntry = ({ id, date, title, body }) => ({
  id,
  date,
  title,
  body: toPublicRichText(body),
});

export async function listJournal(userId, from, to) {
  const found = await JournalEntry.find({ userId, date: between(from, to) }).sort(newestFirst);
  return found.map(toPublicEntry);
}

export async function createJournalEntry(userId, values) {
  return toPublicEntry(await JournalEntry.create({ ...values, userId }));
}

export async function updateJournalEntry(userId, id, values) {
  const entry = await findOwn(JournalEntry, userId, id, 'entry');
  return toPublicEntry(await entry.set(values).save());
}

export async function deleteJournalEntry(userId, id) {
  await (await findOwn(JournalEntry, userId, id, 'entry')).deleteOne();
}
