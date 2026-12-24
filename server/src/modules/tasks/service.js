import mongoose from 'mongoose';
import { plusDays } from '../../lib/dates.js';
import { HttpError } from '../../middleware/errors.js';
import { requireGoal } from '../goals/service.js';
import { Task } from './models.js';
import { nextDueDate } from './repeat.js';

const COMPLETED_SHOWN = 50;

const toPublicTask = (task) => ({
  id: task.id,
  title: task.title,
  notes: task.notes,
  priority: task.priority,
  dueDate: task.dueDate,
  repeat: task.repeat,
  goalId: task.goalId,
  status: task.status,
  completedOn: task.completedOn,
});

async function findTask(userId, id) {
  const task = await Task.findOne({ _id: id, userId });
  if (!task) throw new HttpError(404, 'This task no longer exists.');
  return task;
}

async function saveTask(userId, task) {
  if (task.repeat !== 'none' && !task.dueDate) {
    throw new HttpError(400, 'Check the highlighted fields.', {
      dueDate: 'A repeating task needs a due date.',
    });
  }
  if (task.goalId && task.isModified('goalId')) await requireGoal(userId, task.goalId);
  if (task.isModified('dueDate') || task.isModified('repeat')) {
    task.repeatFrom = task.repeat === 'none' ? null : task.dueDate;
  }
  await task.save();
  return toPublicTask(task);
}

/** Open tasks by due date, or the most recently completed ones. */
export async function listTasks(userId, status) {
  const query = Task.find({ userId, status });
  if (status === 'done') query.sort({ completedOn: -1, updatedAt: -1 }).limit(COMPLETED_SHOWN);
  else query.sort({ dueDate: 1, createdAt: 1 });
  return (await query).map(toPublicTask);
}

/**
 * What matters on one day: tasks due by then, tasks finished that day,
 * and the next few due in the week after it.
 */
export async function getTasksForDay(userId, date) {
  const [open, done] = await Promise.all([
    listTasks(userId, 'open'),
    Task.find({ userId, status: 'done', completedOn: date }).sort({ updatedAt: 1 }),
  ]);
  const weekLater = plusDays(date, 7);
  return {
    today: [...open.filter((t) => t.dueDate && t.dueDate <= date), ...done.map(toPublicTask)],
    upcoming: open.filter((t) => t.dueDate > date && t.dueDate <= weekLater).slice(0, 5),
  };
}

export const createTask = (userId, values) => saveTask(userId, new Task({ ...values, userId }));

export async function updateTask(userId, id, values) {
  const task = await findTask(userId, id);
  return saveTask(userId, task.set(values));
}

/** Completes an open task. A repeating task also gets its next copy. */
export async function completeTask(userId, id, today) {
  // Only one request can move the task from open to done, so a double tap creates one copy.
  const task = await Task.findOneAndUpdate(
    { _id: id, userId, status: 'open' },
    { status: 'done', completedOn: today },
    { returnDocument: 'after' },
  );
  if (!task) return toPublicTask(await findTask(userId, id));

  if (task.repeat !== 'none') {
    const { title, notes, priority, repeat, repeatFrom, goalId } = task;
    const next = await Task.create({
      ...{ userId, title, notes, priority, repeat, repeatFrom, goalId },
      dueDate: nextDueDate(task, today),
    });
    task.nextTaskId = next._id;
    await task.save();
  }
  return toPublicTask(task);
}

/** Undoes a completion, including the next copy if it is still open. */
export async function reopenTask(userId, id) {
  const task = await findTask(userId, id);
  if (task.nextTaskId) await Task.deleteOne({ _id: task.nextTaskId, userId, status: 'open' });
  task.set({ status: 'open', completedOn: null, nextTaskId: null });
  await task.save();
  return toPublicTask(task);
}

export async function deleteTask(userId, id) {
  await (await findTask(userId, id)).deleteOne();
}

/** Clears links to a goal that is being deleted. */
export async function unlinkGoal(userId, goalId) {
  await Task.updateMany({ userId, goalId }, { goalId: null });
}

/** The day each task in a period was finished, one entry per task. */
export async function listCompletionDates(userId, from, to) {
  const completedOn = mongoose.trusted({ $gte: from, $lte: to });
  const tasks = await Task.find({ userId, status: 'done', completedOn }).select('completedOn');
  return tasks.map((task) => task.completedOn);
}
