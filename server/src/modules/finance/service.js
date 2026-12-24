import mongoose from 'mongoose';
import { monthsBetween } from '../../lib/dates.js';
import { HttpError } from '../../middleware/errors.js';
import { getUser } from '../auth/service.js';
import { Budget, Category, SavingsGoal, Transaction } from './models.js';

// Added after some people already had their starting set, so it is offered to everyone once.
const LATER_STARTER = 'Stocks and shares';

const STARTER_CATEGORIES = {
  income: ['Salary', 'Business', 'Gifts', 'Other income'],
  expense: [
    'Food',
    'Housing',
    'Transport',
    'Airtime and data',
    'Bills',
    'Health',
    'Shopping',
    'Fun',
    LATER_STARTER,
    'Other',
  ],
};

const fieldError = (field, message) =>
  new HttpError(400, 'Check the highlighted fields.', { [field]: message });

// Dates are text, so the 31st works as the end of every month.
const inMonths = (from, to = from) => mongoose.trusted({ $gte: `${from}-01`, $lte: `${to}-31` });

/** Adds up amounts for each value of `key`. Returns a Map from that value to cents. */
async function sumBy(userId, key, match = {}) {
  const totals = await Transaction.aggregate([
    { $match: { ...match, userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: key, amount: { $sum: '$amount' } } },
  ]);
  return new Map(totals.map(({ _id, amount }) => [String(_id), amount]));
}

async function findOwn(Model, userId, id, name) {
  const record = await Model.findOne({ _id: id, userId });
  if (!record) throw new HttpError(404, `This ${name} no longer exists.`);
  return record;
}

/* Categories */

const toPublicCategory = ({ id, name, type, archived }) => ({ id, name, type, archived });

/** Gives a person the starting categories they have not had yet. */
async function addStarters(userId) {
  if (await Category.exists({ userId, starter: LATER_STARTER })) return;
  const isNew = !(await Category.exists({ userId }));
  const starters = Object.entries(STARTER_CATEGORIES).flatMap(([type, names]) =>
    names.filter((name) => isNew || name === LATER_STARTER).map((name) => ({ userId, type, name })),
  );
  // Upserts, so two requests at once cannot add the set twice.
  await Category.init();
  await Category.bulkWrite(
    starters.map((filter) => ({
      updateOne: { filter, update: { $set: { starter: filter.name } }, upsert: true },
    })),
    { ordered: false },
  );
}

/** Every category, by name. */
export async function listCategories(userId) {
  await addStarters(userId);
  const categories = await Category.find({ userId });
  return categories.map(toPublicCategory).sort((a, b) => a.name.localeCompare(b.name));
}

async function saveCategory(category) {
  const { userId, type, name } = category;
  const twin = (await Category.find({ userId, type })).find(
    (other) => other.id !== category.id && other.name.toLowerCase() === name.toLowerCase(),
  );
  if (twin) {
    throw fieldError(
      'name',
      twin.archived ? 'This is archived. You can restore it.' : 'You already have this category.',
    );
  }
  return toPublicCategory(await category.save());
}

export const createCategory = (userId, values) => saveCategory(new Category({ ...values, userId }));

export async function updateCategory(userId, id, values) {
  return saveCategory((await findOwn(Category, userId, id, 'category')).set(values));
}

/* Savings goals */

const toPublicSavingsGoal = (goal, saved = 0) => ({
  id: goal.id,
  name: goal.name,
  target: goal.target,
  targetDate: goal.targetDate,
  archived: goal.archived,
  saved,
  progress: Math.min(100, Math.floor((saved / goal.target) * 100)),
});

const savedByGoal = (userId) => sumBy(userId, '$savingsGoalId', { type: 'saving' });

export async function listSavingsGoals(userId) {
  const [goals, saved] = await Promise.all([
    SavingsGoal.find({ userId }).sort({ createdAt: 1 }),
    savedByGoal(userId),
  ]);
  return goals.map((goal) => toPublicSavingsGoal(goal, saved.get(goal.id)));
}

export async function createSavingsGoal(userId, values) {
  return toPublicSavingsGoal(await SavingsGoal.create({ ...values, userId }));
}

export async function updateSavingsGoal(userId, id, values) {
  const goal = await findOwn(SavingsGoal, userId, id, 'savings goal');
  await goal.set(values).save();
  return toPublicSavingsGoal(goal, (await savedByGoal(userId)).get(id));
}

/* Transactions */

const toPublicTransaction = (transaction) => ({
  id: transaction.id,
  type: transaction.type,
  amount: transaction.amount,
  date: transaction.date,
  description: transaction.description,
  categoryId: transaction.categoryId && String(transaction.categoryId),
  savingsGoalId: transaction.savingsGoalId && String(transaction.savingsGoalId),
});

/** Checks that the category or savings goal belongs to this person and suits the type. */
async function checkLink(userId, { type, categoryId, savingsGoalId }) {
  if (type === 'saving') {
    if (!(await SavingsGoal.exists({ _id: savingsGoalId, userId }))) {
      throw fieldError('savingsGoalId', 'Choose a savings goal.');
    }
  } else if (!(await Category.exists({ _id: categoryId, userId, type }))) {
    throw fieldError('categoryId', 'Choose a category.');
  }
}

/** Refuses a change that would leave a savings goal holding less than nothing. */
async function checkSavings(userId, before, after) {
  const changes = new Map();
  const add = (transaction, sign) => {
    if (transaction?.type !== 'saving') return;
    const id = String(transaction.savingsGoalId);
    changes.set(id, (changes.get(id) ?? 0) + sign * transaction.amount);
  };
  add(before, -1);
  add(after, 1);
  if (![...changes.values()].some((change) => change < 0)) return;

  const saved = await savedByGoal(userId);
  for (const [id, change] of changes) {
    if (change < 0 && (saved.get(id) ?? 0) + change < 0) {
      const message = 'This would take out more than has been saved.';
      throw after ? fieldError('amount', message) : new HttpError(400, message);
    }
  }
}

/** Transactions matching the filters given, newest first. */
export async function listTransactions(userId, { from, to, ...filters }) {
  const range = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  if (from || to) filters.date = mongoose.trusted(range);
  const found = await Transaction.find({ ...filters, userId }).sort({ date: -1, createdAt: -1 });
  return found.map(toPublicTransaction);
}

export async function createTransaction(userId, values) {
  await checkLink(userId, values);
  await checkSavings(userId, null, values);
  return toPublicTransaction(await Transaction.create({ ...values, userId }));
}

/** Replaces a transaction, clearing the link that no longer applies if its type changed. */
export async function updateTransaction(userId, id, values) {
  const transaction = await findOwn(Transaction, userId, id, 'transaction');
  await checkLink(userId, values);
  await checkSavings(userId, transaction, values);
  await transaction.set({ categoryId: null, savingsGoalId: null, ...values }).save();
  return toPublicTransaction(transaction);
}

export async function deleteTransaction(userId, id) {
  const transaction = await findOwn(Transaction, userId, id, 'transaction');
  await checkSavings(userId, transaction, null);
  await transaction.deleteOne();
}

/* Figures. All of them are worked out from the transactions each time. */

/** Expenses in a month for each category, largest first. */
export async function getSpendingByCategory(userId, month) {
  const [spent, categories] = await Promise.all([
    sumBy(userId, '$categoryId', { type: 'expense', date: inMonths(month) }),
    Category.find({ userId }),
  ]);
  return categories
    .filter(({ id }) => spent.has(id))
    .map(({ id, name }) => ({ categoryId: id, name, amount: spent.get(id) }))
    .sort((a, b) => b.amount - a.amount);
}

/** Every budget for a month, with what has been spent and what is left. */
export async function listBudgets(userId, month) {
  const [budgets, spending, categories] = await Promise.all([
    Budget.find({ userId, month }),
    getSpendingByCategory(userId, month),
    Category.find({ userId }),
  ]);
  const names = new Map(categories.map(({ id, name }) => [id, name]));
  return budgets
    .map(({ categoryId, limit }) => {
      const id = String(categoryId);
      const spent = spending.find((entry) => entry.categoryId === id)?.amount ?? 0;
      return { categoryId: id, name: names.get(id), limit, spent, remaining: limit - spent };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function setBudget(userId, month, categoryId, limit) {
  await checkLink(userId, { type: 'expense', categoryId });
  const budget = { userId, month, categoryId };
  await Budget.updateOne(budget, { ...budget, limit }, { upsert: true, runValidators: true });
}

export async function deleteBudget(userId, month, categoryId) {
  await Budget.deleteOne({ userId, month, categoryId });
}

/**
 * The month's totals and spending, and the balance over all time:
 * starting balance + income − expenses − amounts set aside as savings.
 */
export async function getSummary(userId, month) {
  const [{ startingBalance }, all, inMonth, spending] = await Promise.all([
    getUser(userId),
    sumBy(userId, '$type'),
    sumBy(userId, '$type', { date: inMonths(month) }),
    getSpendingByCategory(userId, month),
  ]);
  const total = (totals, type) => totals.get(type) ?? 0;
  return {
    month,
    startingBalance,
    balance: startingBalance + total(all, 'income') - total(all, 'expense') - total(all, 'saving'),
    income: total(inMonth, 'income'),
    expenses: total(inMonth, 'expense'),
    saved: total(inMonth, 'saving'),
    spending,
    hasRecords: all.size > 0,
  };
}

/** Income and expenses for every month from one to another, including months with neither. */
export async function getTrends(userId, from, to) {
  const months = monthsBetween(from, to);
  if (months.length > 60) throw fieldError('to', 'Choose five years or less.');
  const month = { $substrBytes: ['$date', 0, 7] };
  const [income, expenses] = await Promise.all(
    ['income', 'expense'].map((type) => sumBy(userId, month, { type, date: inMonths(from, to) })),
  );
  return months.map((name) => ({
    month: name,
    income: income.get(name) ?? 0,
    expenses: expenses.get(name) ?? 0,
  }));
}

/** Income, expenses and amounts set aside in a period, as dates, types and cents. */
export async function listAmounts(userId, from, to) {
  const date = mongoose.trusted({ $gte: from, $lte: to });
  const found = await Transaction.find({ userId, date }).select('date type amount');
  return found.map(({ date: day, type, amount }) => ({ date: day, type, amount }));
}
