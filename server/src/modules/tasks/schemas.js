import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';

const fields = z.strictObject({
  title: z.string().trim().min(1, 'Enter a title.').max(200, 'Use a shorter title.'),
  notes: z.string().trim().max(5000, 'Use shorter notes.').optional(),
  priority: z.enum(['low', 'normal', 'high']).optional(),
  dueDate: calendarDate.nullable().optional(),
  repeat: z.enum(['none', 'daily', 'weekly', 'monthly']).optional(),
  goalId: z
    .string()
    .regex(/^[0-9a-f]{24}$/i, 'Choose a goal from the list.')
    .nullable()
    .optional(),
});

export const createTaskSchema = fields;
export const updateTaskSchema = fields.partial();
export const completeTaskSchema = z.strictObject({ today: calendarDate });
export const listTasksSchema = z.strictObject({ status: z.enum(['open', 'done']).default('open') });
