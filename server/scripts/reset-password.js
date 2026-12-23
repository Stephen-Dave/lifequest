// Usage: npm run reset-password -- someone@example.com
// Sets a new password and signs the account out everywhere.
import { createInterface } from 'node:readline/promises';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/database.js';
import { User } from '../src/modules/auth/models.js';
import { newPassword } from '../src/modules/auth/schemas.js';
import { hashPassword } from '../src/modules/auth/service.js';

async function resetPassword(email) {
  if (!email) throw new Error('Add the account email to the command.');
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env.');
  await connectDatabase(process.env.MONGODB_URI);

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) throw new Error('No account uses that email.');

  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question('New password (shown as you type): ');
  prompt.close();

  const result = newPassword.safeParse(answer);
  if (!result.success) throw new Error(result.error.issues[0].message);

  user.passwordHash = await hashPassword(result.data);
  await user.save();
  await mongoose.connection.collection('sessions').deleteMany({ 'session.userId': user.id });
  console.log('Password changed. Log in again with the new password.');
}

try {
  await resetPassword(process.argv[2]);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
