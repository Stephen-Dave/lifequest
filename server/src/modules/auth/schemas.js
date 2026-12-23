import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.'));

// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
export const newPassword = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Use a shorter password.');

export const registerSchema = z.strictObject({
  name: z.string().trim().min(1, 'Enter your name.').max(80, 'Use a shorter name.'),
  email,
  password: newPassword,
});

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, 'Enter your password.').max(200, 'Use a shorter password.'),
});
