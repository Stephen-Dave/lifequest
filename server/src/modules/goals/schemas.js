import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';

const LARGEST = 1_000_000_000;

const fields = z.strictObject({
  title: z.string().trim().min(1, 'Enter a title.').max(200, 'Use a shorter title.'),
  area: z.enum(['personal', 'learning', 'finance', 'lifestyle']),
  target: z
    .number('Enter a number.')
    .positive('Enter a target above zero.')
    .max(LARGEST, 'Enter a smaller number.')
    .nullable()
    .optional(),
  current: z
    .number('Enter a number.')
    .min(0, 'Enter zero or more.')
    .max(LARGEST, 'Enter a smaller number.')
    .optional(),
  unit: z.string().trim().max(30, 'Use a shorter unit.').optional(),
  dueDate: calendarDate.nullable().optional(),
  milestones: z
    .array(
      z.strictObject({
        title: z.string().trim().min(1, 'Enter a milestone.').max(200, 'Use a shorter milestone.'),
        done: z.boolean(),
      }),
    )
    .max(50, 'Use 50 milestones or fewer.')
    .optional(),
});

export const createGoalSchema = fields;
export const updateGoalSchema = fields.partial().extend({
  status: z.enum(['active', 'done']).optional(),
});
