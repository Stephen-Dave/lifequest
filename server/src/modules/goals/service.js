import { HttpError } from '../../middleware/errors.js';
import { Goal } from './models.js';

/** Percentage from the target if there is one, otherwise from milestones, otherwise null. */
export function goalProgress({ status, target, current, milestones }) {
  if (status === 'done') return 100;
  if (target) return Math.min(100, Math.floor((current / target) * 100));
  if (milestones.length === 0) return null;
  return Math.floor((milestones.filter((m) => m.done).length / milestones.length) * 100);
}

const toPublicGoal = (goal) => ({
  id: goal.id,
  title: goal.title,
  area: goal.area,
  target: goal.target,
  current: goal.current,
  unit: goal.unit,
  dueDate: goal.dueDate,
  milestones: goal.milestones.map(({ title, done }) => ({ title, done })),
  status: goal.status,
  progress: goalProgress(goal),
});

async function findGoal(userId, id) {
  const goal = await Goal.findOne({ _id: id, userId });
  if (!goal) throw new HttpError(404, 'This goal no longer exists.');
  return goal;
}

/** Stops other records linking to a goal the user does not have. */
export async function requireGoal(userId, id) {
  if (!(await Goal.exists({ _id: id, userId }))) {
    throw new HttpError(400, 'Check the highlighted fields.', {
      goalId: 'Choose a goal from the list.',
    });
  }
}

export async function listGoals(userId) {
  return (await Goal.find({ userId }).sort({ createdAt: 1 })).map(toPublicGoal);
}

/** Goals still being worked on, with the nearest target dates first. */
export async function getActiveGoals(userId) {
  const goals = (await listGoals(userId)).filter((goal) => goal.status === 'active');
  return goals.sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));
}

export async function createGoal(userId, values) {
  return toPublicGoal(await Goal.create({ ...values, userId }));
}

export async function updateGoal(userId, id, values) {
  const goal = await findGoal(userId, id);
  await goal.set(values).save();
  return toPublicGoal(goal);
}

export async function deleteGoal(userId, id) {
  await (await findGoal(userId, id)).deleteOne();
}
