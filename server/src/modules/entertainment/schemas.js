import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { itemType } from '../types/schemas.js';
import { ITEM_STATUSES, ITEM_TYPES } from './models.js';

const count = z.int('Enter a whole number.').max(10_000, 'Enter a smaller number.');

const fields = z.strictObject({
  type: itemType(ITEM_TYPES),
  title: z.string().trim().min(1, 'Enter a title.').max(200, 'Use a shorter title.'),
  creator: z.string().trim().max(200, 'Use a shorter name.').optional(),
  status: z.enum(ITEM_STATUSES).optional(),
  total: count.min(1, 'Enter one or more.').nullable().optional(),
  completed: count.min(0, 'Enter zero or more.').optional(),
  rating: z.int().min(1).max(5).nullable().optional(),
  favourite: z.boolean().optional(),
  finishedOn: calendarDate.nullable().optional(),
});
export const createItemSchema = fields;
export const updateItemSchema = fields.partial();
