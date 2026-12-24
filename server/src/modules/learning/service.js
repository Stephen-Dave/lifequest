import mongoose from 'mongoose';
import { plusDays, weekStart } from '../../lib/dates.js';
import * as notes from '../../lib/notes.js';
import { HttpError } from '../../middleware/errors.js';
import { requireType } from '../types/service.js';
import { ITEM_TYPES, LearningItem, LearningSession } from './models.js';

const noTime = { minutes: 0, count: 0, lastDate: null };

/** A percentage worked out from the total if there is one, otherwise the one entered, or null. */
export function itemProgress({ total, completed, progress }) {
  return total ? Math.floor((completed / total) * 100) : progress;
}

/** Changes an item without saving it. Progress cannot go past the end. */
function changeItem(item, values) {
  item.set(values);
  if (item.total && item.completed > item.total) {
    throw new HttpError(400, 'Check the highlighted fields.', {
      completed: 'This is more than the total.',
    });
  }
  return item;
}

const toPublicItem = (item, time = noTime) => ({
  id: item.id,
  type: item.type,
  title: item.title,
  creator: item.creator,
  status: item.status,
  progress: itemProgress(item),
  measure: item.measure,
  total: item.total,
  completed: item.completed,
  noteCount: item.notes.length,
  sessionCount: time.count,
  totalMinutes: time.minutes,
  lastSessionOn: time.lastDate,
});

const toPublicSession = (session) => ({
  id: session.id,
  itemId: String(session.itemId),
  date: session.date,
  minutes: session.minutes,
  note: session.note,
});

const newestFirst = { date: -1, createdAt: -1 };
const sumMinutes = (sessions) => sessions.reduce((sum, { minutes }) => sum + minutes, 0);

async function findItem(userId, id) {
  const item = await LearningItem.findOne({ _id: id, userId });
  if (!item) throw new HttpError(404, 'This item no longer exists.');
  return item;
}

async function findSession(userId, id) {
  const session = await LearningSession.findOne({ _id: id, userId });
  if (!session) throw new HttpError(404, 'This session no longer exists.');
  return session;
}

/** Time recorded against each item, by item ID. */
async function timeByItem(userId) {
  const totals = await LearningSession.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$itemId',
        minutes: { $sum: '$minutes' },
        count: { $sum: 1 },
        lastDate: { $max: '$date' },
      },
    },
  ]);
  return new Map(totals.map(({ _id, ...time }) => [String(_id), time]));
}

/** Every item with its total time, the most recently worked on or added first. */
export async function listItems(userId) {
  const [items, times] = await Promise.all([
    LearningItem.find({ userId }).sort({ createdAt: -1 }),
    timeByItem(userId),
  ]);
  const lastTouched = (item) =>
    times.get(item.id)?.lastDate ?? item.createdAt.toISOString().slice(0, 10);
  return items
    .sort((a, b) => lastTouched(b).localeCompare(lastTouched(a)))
    .map((item) => toPublicItem(item, times.get(item.id)));
}

/** One item with its notes and sessions, newest first. */
export async function getItem(userId, id) {
  const item = await findItem(userId, id);
  const sessions = await LearningSession.find({ userId, itemId: id }).sort(newestFirst);
  const time = {
    minutes: sumMinutes(sessions),
    count: sessions.length,
    lastDate: sessions[0]?.date ?? null,
  };
  return {
    ...toPublicItem(item, time),
    notes: notes.toPublicNotes(item.notes),
    sessions: sessions.map(toPublicSession),
  };
}

export async function createItem(userId, values) {
  await requireType(userId, 'learning', values.type, ITEM_TYPES);
  return toPublicItem(await changeItem(new LearningItem({ userId }), values).save());
}

export async function updateItem(userId, id, values) {
  const item = await findItem(userId, id);
  if (values.type) await requireType(userId, 'learning', values.type, ITEM_TYPES);
  await changeItem(item, values).save();
  return getItem(userId, id);
}

/** Removes an item with its notes and the time recorded against it. */
export async function deleteItem(userId, id) {
  const item = await findItem(userId, id);
  await LearningSession.deleteMany({ userId, itemId: id });
  await item.deleteOne();
}

export const addNote = async (userId, id, values) =>
  notes.addNote(await findItem(userId, id), values);
export const updateNote = async (userId, id, noteId, values) =>
  notes.updateNote(await findItem(userId, id), noteId, values);
export const deleteNote = async (userId, id, noteId) =>
  notes.deleteNote(await findItem(userId, id), noteId);

/** Finds the item a session is for, and stops sessions linking to anything else. */
async function requireItem(userId, itemId) {
  const item = await LearningItem.findOne({ _id: itemId, userId });
  if (!item) {
    throw new HttpError(400, 'Check the highlighted fields.', {
      itemId: 'Choose what you worked on.',
    });
  }
  return item;
}

/** Records time, and how far the item has got if given. A planned item becomes active. */
export async function createSession(userId, { completed = null, ...values }) {
  const item = await requireItem(userId, values.itemId);
  if (completed !== null) changeItem(item, { completed });
  if (item.status === 'planned') item.set({ status: 'active' });
  const session = await LearningSession.create({ ...values, userId });
  await item.save();
  return toPublicSession(session);
}

export async function updateSession(userId, id, values) {
  const session = await findSession(userId, id);
  if (values.itemId) await requireItem(userId, values.itemId);
  await session.set(values).save();
  return toPublicSession(session);
}

export async function deleteSession(userId, id) {
  await (await findSession(userId, id)).deleteOne();
}

const findWeek = (userId, start) =>
  LearningSession.find({
    userId,
    date: mongoose.trusted({ $gte: start, $lte: plusDays(start, 6) }),
  }).sort(newestFirst);

/** The Monday-to-Sunday week containing `date`: its sessions, and totals by day and type. */
export async function getWeek(userId, date) {
  const start = weekStart(date);
  const [sessions, items] = await Promise.all([
    findWeek(userId, start),
    LearningItem.find({ userId }).select('title type'),
  ]);
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const typeOf = (session) => itemsById.get(String(session.itemId))?.type;
  const customTypes = new Set(sessions.map(typeOf).filter((type) => !ITEM_TYPES.includes(type)));
  return {
    start,
    minutes: sumMinutes(sessions),
    days: Array.from({ length: 7 }, (_, i) => {
      const day = plusDays(start, i);
      return { date: day, minutes: sumMinutes(sessions.filter((s) => s.date === day)) };
    }),
    types: [...ITEM_TYPES, ...customTypes]
      .map((type) => ({
        type,
        minutes: sumMinutes(sessions.filter((session) => typeOf(session) === type)),
      }))
      .filter(({ minutes }) => minutes > 0),
    sessions: sessions.map((session) => ({
      ...toPublicSession(session),
      itemTitle: itemsById.get(String(session.itemId))?.title ?? '',
    })),
  };
}

/** For the dashboard: time this week, and what is in progress. */
export async function getLearningSummary(userId, date) {
  const [sessions, items] = await Promise.all([
    findWeek(userId, weekStart(date)),
    listItems(userId),
  ]);
  return {
    weekMinutes: sumMinutes(sessions),
    active: items.filter((item) => item.status === 'active'),
  };
}

/** Learning sessions in a period, as dates and minutes. */
export async function listSessionTimes(userId, from, to) {
  const date = mongoose.trusted({ $gte: from, $lte: to });
  const sessions = await LearningSession.find({ userId, date });
  return sessions.map((session) => ({ date: session.date, minutes: session.minutes }));
}
