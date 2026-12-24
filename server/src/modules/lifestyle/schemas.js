import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { richText } from '../../lib/richText.js';
import { ACTIVITY_KINDS } from './models.js';

const minutes = z
  .int('Enter the time in whole minutes.')
  .min(0, 'Enter zero or more.')
  .max(1440, 'A day has 24 hours.');
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a time.');
const rating = z.int().min(1).max(5);

/** Only the parts sent are changed. Null clears one. */
export const dailyLogSchema = z
  .strictObject({
    mood: rating.nullable(),
    energy: rating.nullable(),
    bedTime: time.nullable(),
    wakeTime: time.nullable(),
    sleepQuality: rating.nullable(),
    screenMinutes: minutes.nullable(),
  })
  .partial()
  // The two times only mean something together.
  .superRefine(({ bedTime = null, wakeTime = null }, context) => {
    const refuse = (field, message) => context.addIssue({ code: 'custom', path: [field], message });
    if (bedTime && !wakeTime) refuse('wakeTime', 'Add when you woke up too.');
    if (wakeTime && !bedTime) refuse('bedTime', 'Add when you went to sleep too.');
    if (bedTime && bedTime === wakeTime) refuse('wakeTime', 'Enter two different times.');
  });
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
