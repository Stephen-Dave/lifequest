import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { richText } from '../../lib/richText.js';
import { ACTIVITY_KINDS } from './models.js';

const minutes = z
  .int('Enter the time in whole minutes.')
  .min(0, 'Enter zero or more.')
  .max(1440, 'A day has 24 hours.');
const rating = z.int().min(1).max(5);

/** Only the parts sent are changed. Null clears one. */
export const dailyLogSchema = z
  .strictObject({
    mood: rating.nullable(),
    energy: rating.nullable(),
    sleepMinutes: minutes.nullable(),
    sleepQuality: rating.nullable(),
    screenMinutes: minutes.nullable(),
  })
  .partial();
export const daySchema = z.strictObject({ date: calendarDate });
export const rangeSchema = z.strictObject({ from: calendarDate, to: calendarDate });

export const createActivitySchema = z.strictObject({
  date: calendarDate,
  kind: z.enum(ACTIVITY_KINDS),
  name: z.string().trim().min(1, 'Enter what you did.').max(100, 'Use a shorter name.'),
  minutes: minutes.min(1, 'Enter at least one minute.'),
});
export const updateActivitySchema = createActivitySchema.partial();

export const createJournalEntrySchema = z.strictObject({
  date: calendarDate,
  title: z.string().trim().max(200, 'Use a shorter title.').optional(),
  body: richText,
});
export const updateJournalEntrySchema = createJournalEntrySchema.partial();
