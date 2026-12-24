import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { ITEM_STATUSES, ITEM_TYPES } from './models.js';

const itemFields = z.strictObject({
  type: z.enum(ITEM_TYPES),
  title: z.string().trim().min(1, 'Enter a title.').max(200, 'Use a shorter title.'),
  creator: z.string().trim().max(200, 'Use a shorter name.').optional(),
  status: z.enum(ITEM_STATUSES).optional(),
  progress: z
    .int('Enter a whole number.')
    .min(0, 'Enter 0 to 100.')
    .max(100, 'Enter 0 to 100.')
    .nullable()
    .optional(),
});
export const createItemSchema = itemFields;
export const updateItemSchema = itemFields.partial();

const text = z.string().trim().min(1, 'Write a note.').max(10_000, 'Use a shorter note.');
export const createNoteSchema = z.strictObject({ text, date: calendarDate });
export const updateNoteSchema = z.strictObject({ text });

const sessionFields = z.strictObject({
  itemId: z.string().regex(/^[0-9a-f]{24}$/i, 'Choose what you worked on.'),
  date: calendarDate,
  minutes: z
    .int('Enter the time in whole minutes.')
    .min(1, 'Enter at least one minute.')
    .max(1440, 'A day has 1,440 minutes.'),
  note: z.string().trim().max(1000, 'Use a shorter note.').optional(),
});
export const createSessionSchema = sessionFields;
export const updateSessionSchema = sessionFields.partial();
export const listSessionsSchema = z.strictObject({ week: calendarDate });
