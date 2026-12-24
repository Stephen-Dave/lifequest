import mongoose from 'mongoose';
import * as notes from '../../lib/notes.js';
import { HttpError } from '../../middleware/errors.js';
import { requireType } from '../types/service.js';
import { EntertainmentItem, ITEM_TYPES } from './models.js';

const toPublicItem = (item) => ({
  id: item.id,
  type: item.type,
  title: item.title,
  creator: item.creator,
  status: item.status,
  total: item.total,
  completed: item.completed,
  progress: item.total ? Math.floor((item.completed / item.total) * 100) : null,
  rating: item.rating,
  favourite: item.favourite,
  finishedOn: item.finishedOn,
  noteCount: item.notes.length,
});

const withNotes = (item) => ({ ...toPublicItem(item), notes: notes.toPublicNotes(item.notes) });

async function findItem(userId, id) {
  const item = await EntertainmentItem.findOne({ _id: id, userId });
  if (!item) throw new HttpError(404, 'This item no longer exists.');
  return item;
}

async function saveItem(item, values) {
  if (values.type) await requireType(item.userId, 'entertainment', values.type, ITEM_TYPES);
  item.set(values);
  if (item.status !== 'done') item.finishedOn = null;
  if (item.total && item.completed > item.total) {
    throw new HttpError(400, 'Check the highlighted fields.', {
      completed: 'This is more than the total.',
    });
  }
  return item.save();
}

/** Every item, the most recently finished or added first. */
export async function listItems(userId) {
  const items = await EntertainmentItem.find({ userId }).sort({ createdAt: -1 });
  const lastTouched = (item) => item.finishedOn ?? item.createdAt.toISOString().slice(0, 10);
  return items.sort((a, b) => lastTouched(b).localeCompare(lastTouched(a))).map(toPublicItem);
}

export const getItem = async (userId, id) => withNotes(await findItem(userId, id));

export async function createItem(userId, values) {
  return toPublicItem(await saveItem(new EntertainmentItem({ userId }), values));
}

export async function updateItem(userId, id, values) {
  return withNotes(await saveItem(await findItem(userId, id), values));
}

/** Removes an item with its notes. */
export async function deleteItem(userId, id) {
  await (await findItem(userId, id)).deleteOne();
}

export const addNote = async (userId, id, values) =>
  notes.addNote(await findItem(userId, id), values);
export const updateNote = async (userId, id, noteId, values) =>
  notes.updateNote(await findItem(userId, id), noteId, values);
export const deleteNote = async (userId, id, noteId) =>
  notes.deleteNote(await findItem(userId, id), noteId);

/** For the dashboard: what is being enjoyed now, and how much is waiting. */
export async function getEntertainmentSummary(userId) {
  const items = await listItems(userId);
  return {
    active: items.filter((item) => item.status === 'active'),
    plannedCount: items.filter((item) => item.status === 'planned').length,
  };
}

/** The day each item in a period was finished, one entry per item. */
export async function listFinishDates(userId, from, to) {
  const finishedOn = mongoose.trusted({ $gte: from, $lte: to });
  const items = await EntertainmentItem.find({ userId, finishedOn }).select('finishedOn');
  return items.map((item) => item.finishedOn);
}
