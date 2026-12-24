import { z } from 'zod';
import { HttpError } from '../middleware/errors.js';
import { calendarDate } from './dates.js';
import { fromPlainText, richText, richTextField, toPublicRichText } from './richText.js';

// Notes kept inside another record, such as a book or a film.

/** For Mongoose. Notes written before formatting was added have `text` and no `body`. */
export const notesField = [{ text: String, body: richTextField, date: String }];

export const createNoteSchema = z.strictObject({ body: richText, date: calendarDate });
export const updateNoteSchema = z.strictObject({ body: richText });

const toPublicNote = (note) => ({
  id: note.id,
  body: note.body.length ? toPublicRichText(note.body) : fromPlainText(note.text ?? ''),
  date: note.date,
});

/** Newest first. */
export const toPublicNotes = (notes) =>
  notes
    .map(toPublicNote)
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));

function findNote(record, noteId) {
  const note = record.notes.id(noteId);
  if (!note) throw new HttpError(404, 'This note no longer exists.');
  return note;
}

export async function addNote(record, values) {
  record.notes.push(values);
  await record.save();
  return toPublicNote(record.notes.at(-1));
}

export async function updateNote(record, noteId, values) {
  const note = findNote(record, noteId);
  note.set(values);
  await record.save();
  return toPublicNote(note);
}

export async function deleteNote(record, noteId) {
  findNote(record, noteId).deleteOne();
  await record.save();
}
