import { z } from 'zod';
import { calendarDate, calendarMonth } from '../../lib/dates.js';
import { MOST_CENTS } from '../../lib/money.js';

const amount = z
  .int('Enter an amount, such as 1,250 or 1,250.50.')
  .max(MOST_CENTS, 'Enter a smaller amount.');
const positiveAmount = amount.min(1, 'Enter an amount above zero.');
const recordId = (message) => z.string(message).regex(/^[0-9a-f]{24}$/i, message);
const description = z.string().trim().max(200, 'Use a shorter description.').default('');

const categorised = {
  amount: positiveAmount,
  date: calendarDate,
  description,
  categoryId: recordId('Choose a category.'),
};

/** A whole transaction. Edits send all of it, because the type decides which fields apply. */
export const transactionSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('income'), ...categorised }),
  z.strictObject({ type: z.literal('expense'), ...categorised }),
  z.strictObject({
    type: z.literal('saving'),
    amount: amount
      .min(-MOST_CENTS, 'Enter a smaller amount.')
      .refine((value) => value !== 0, 'Enter an amount above zero.'),
    date: calendarDate,
    description,
    savingsGoalId: recordId('Choose a savings goal.'),
  }),
]);

export const listTransactionsSchema = z.strictObject({
  from: calendarDate.optional(),
  to: calendarDate.optional(),
  type: z.enum(['income', 'expense', 'saving']).optional(),
  categoryId: recordId('Choose a category.').optional(),
});

const name = z.string().trim().min(1, 'Enter a name.').max(60, 'Use a shorter name.');

export const createCategorySchema = z.strictObject({ name, type: z.enum(['income', 'expense']) });
export const updateCategorySchema = z.strictObject({
  name: name.optional(),
  archived: z.boolean().optional(),
});

export const createSavingsGoalSchema = z.strictObject({
  name,
  target: positiveAmount,
  targetDate: calendarDate.nullable().optional(),
});
export const updateSavingsGoalSchema = createSavingsGoalSchema
  .partial()
  .extend({ archived: z.boolean().optional() });

export const budgetSchema = z.strictObject({ limit: positiveAmount });
export const monthSchema = z.strictObject({ month: calendarMonth });
export const trendsSchema = z
  .strictObject({ from: calendarMonth, to: calendarMonth })
  .refine(({ from, to }) => from <= to, { path: ['to'], message: 'Choose a later month.' });
