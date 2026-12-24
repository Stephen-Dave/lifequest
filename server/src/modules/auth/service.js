import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { HttpError } from '../../middleware/errors.js';
import { User } from './models.js';

const HASH_ROUNDS = 12;
// Compared against when the email is unknown, so both failures take the same time.
const UNUSED_HASH = bcrypt.hashSync('no account uses this', HASH_ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, HASH_ROUNDS);

const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  startingBalance: user.startingBalance,
});

export async function registerUser({ name, email, password }) {
  try {
    const user = await User.create({ name, email, passwordHash: await hashPassword(password) });
    return toPublicUser(user);
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(409, 'Check the highlighted fields.', {
        email: 'An account with this email already exists.',
      });
    }
    throw err;
  }
}

export async function checkLogin({ email, password }) {
  const user = await User.findOne({ email });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? UNUSED_HASH);
  if (!user || !matches) throw new HttpError(401, 'Email or password is incorrect.');
  return toPublicUser(user);
}

async function findUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw new HttpError(401, 'Please log in.');
  return user;
}

export const getUser = async (userId) => toPublicUser(await findUser(userId));

/** Only the names and pictures of some people, by their ID. */
export async function listPeople(userIds) {
  const users = await User.find({ _id: mongoose.trusted({ $in: userIds }) }).select('name avatar');
  return new Map(users.map((user) => [user.id, { name: user.name, avatar: user.avatar }]));
}

export async function updateUser(userId, values) {
  const user = await findUser(userId);
  return toPublicUser(await user.set(values).save());
}

/** Signs an account out everywhere, except in the session given, if any. */
export const endSessions = (userId, exceptId = null) =>
  mongoose.connection
    .collection('sessions')
    .deleteMany({ 'session.userId': userId, _id: { $ne: exceptId } });

/** Changes the password and signs out every other device. */
export async function changePassword(userId, sessionId, { currentPassword, newPassword }) {
  const user = await findUser(userId);
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Check the highlighted fields.', {
      currentPassword: 'This is not your current password.',
    });
  }
  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  await endSessions(userId, sessionId);
}
