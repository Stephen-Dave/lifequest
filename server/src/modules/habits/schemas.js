import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';

const fields = z.strictObject({
  name: z.string().trim().min(1, 'Enter a name.').max(100, 'Use a shorter name.'),
  frequency: z.enum(['daily', 'weekly', 'monthly']),
  daysOfWeek: z.array(z.int().min(0).max(6)).min(1, 'Choose at least one day.').max(7).optional(),
  timesPerPeriod: z
    .int('Enter a whole number.')
    .min(1, 'Enter 1 or more.')
    .max(31, 'Enter 31 or fewer.')
    .optional(),
  routine: z.string().trim().max(50, 'Use a shorter routine name.').optional(),
});

export const createHabitSchema = fields.extend({ startDate: calendarDate });
export const updateHabitSchema = fields.partial().extend({ archived: z.boolean().optional() });
export const listHabitsSchema = z.strictObject({ today: calendarDate });
