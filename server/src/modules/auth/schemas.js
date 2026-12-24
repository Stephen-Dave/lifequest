import { z } from 'zod';
import { MOST_CENTS } from '../../lib/money.js';
import { AVATARS } from './models.js';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.'));

// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
export const newPassword = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Use a shorter password.');

const name = z.string().trim().min(1, 'Enter your name.').max(80, 'Use a shorter name.');

export const registerSchema = z.strictObject({
  name,
  email,
  password: newPassword,
  // From a Circle invite link, which works even when new accounts are turned off.
  invite: z.string().max(100).optional(),
});

const existingPassword = z
  .string()
  .min(1, 'Enter your password.')
  .max(200, 'Use a shorter password.');

export const loginSchema = z.strictObject({ email, password: existingPassword });

export const changePasswordSchema = z.strictObject({
  currentPassword: existingPassword,
  newPassword,
});

export const updateUserSchema = z
  .strictObject({
    name,
    avatar: z.enum(AVATARS).nullable(),
    startingBalance: z
      .int('Enter an amount, such as 1,250 or 1,250.50.')
      .min(-MOST_CENTS, 'Enter a smaller amount.')
      .max(MOST_CENTS, 'Enter a smaller amount.'),
  })
  .partial();
