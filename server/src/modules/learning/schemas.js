import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { richText } from '../../lib/richText.js';
import { ITEM_STATUSES, ITEM_TYPES, MEASURES } from './models.js';

const LARGEST = 100_000;
const completed = z
  .int('Enter a whole number.')
  .min(0, 'Enter zero or more.')
  .max(LARGEST, 'Enter a smaller number.');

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
  measure: z.enum(MEASURES).optional(),
  total: z
    .int('Enter a whole number.')
    .min(1, 'Enter one or more.')
    .max(LARGEST, 'Enter a smaller number.')
    .nullable()
    .optional(),
  completed: completed.optional(),
});
export const createItemSchema = itemFields;
export const updateItemSchema = itemFields.partial();

export const createNoteSchema = z.strictObject({ body: richText, date: calendarDate });
export const updateNoteSchema = z.strictObject({ body: richText });

const sessionFields = z.strictObject({
  itemId: z.string().regex(/^[0-9a-f]{24}$/i, 'Choose what you worked on.'),
  date: calendarDate,
  minutes: z
    .int('Enter the time in whole minutes.')
    .min(1, 'Enter at least one minute.')
    .max(1440, 'A day has 1,440 minutes.'),
  note: z.string().trim().max(1000, 'Use a shorter note.').optional(),
});
// `completed` also records how far the item has got.
export const createSessionSchema = sessionFields.extend({ completed: completed.optional() });
export const updateSessionSchema = sessionFields.partial();
export const listSessionsSchema = z.strictObject({ week: calendarDate });
