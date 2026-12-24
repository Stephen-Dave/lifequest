import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { KINDS } from './shareable.js';

const id = z.string().regex(/^[0-9a-f]{24}$/i, 'Not found.');

export const todaySchema = z.strictObject({ today: calendarDate });
export const shareSchema = z.strictObject({ kind: z.enum(KINDS), itemId: id });
export const messagesSchema = z.strictObject({ before: id.optional() });
export const messageSchema = z.strictObject({
  text: z.string().trim().min(1, 'Write a message.').max(2000, 'Use a shorter message.'),
});
export const seenSchema = z.strictObject({ messageId: id });
