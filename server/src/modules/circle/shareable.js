import { listItems as listEntertainment } from '../entertainment/service.js';
import { listSavingsGoals } from '../finance/service.js';
import { listGoals } from '../goals/service.js';
import { listHabits } from '../habits/service.js';
import { listItems as listLearning } from '../learning/service.js';

const notArchived = (record) => !record.archived;

/**
 * Everything that can be shared, and exactly what a friend sees of it. Only the fields named here
 * leave an account. Notes, amounts of money, moods and the journal are never among them.
 */
const kinds = {
  learning: async (userId) =>
    (await listLearning(userId)).map(({ id, title, creator, status, progress }) => ({
      id,
      title,
      creator,
      status,
      progress,
    })),
  habit: async (userId, today) =>
    (await listHabits(userId, today))
      .filter(notArchived)
      .map(({ id, name, frequency, streak }) => ({ id, title: name, frequency, streak })),
  goal: async (userId) =>
    (await listGoals(userId)).map(({ id, title, status, progress }) => ({
      id,
      title,
      status,
      progress,
    })),
  savings: async (userId) =>
    (await listSavingsGoals(userId))
      .filter(notArchived)
      .map(({ id, name, progress }) => ({ id, title: name, progress })),
  entertainment: async (userId) =>
    (await listEntertainment(userId)).map(({ id, title, creator, status, progress, rating }) => ({
      id,
      title,
      creator,
      status,
      progress,
      rating,
    })),
};
export const KINDS = Object.keys(kinds);

/** What a person could share, limited to some kinds if given. */
export async function listShareable(userId, today, only = KINDS) {
  const lists = await Promise.all(
    only.map(async (kind) =>
      (await kinds[kind](userId, today)).map((record) => ({ kind, ...record })),
    ),
  );
  return lists.flat();
}
