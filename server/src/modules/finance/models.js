import mongoose from 'mongoose';

// Every amount is a whole number of cents. There are deliberately no fields for bank, card or
// M-Pesa details.

const userId = { type: mongoose.ObjectId, required: true };
const cents = { type: Number, required: true, validate: Number.isSafeInteger };

const categorySchema = new mongoose.Schema(
  {
    userId,
    name: { type: String, required: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    // Set on the starting categories, so each is given once and can then be renamed.
    starter: { type: String },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true },
);
categorySchema.index({ userId: 1, type: 1, name: 1 }, { unique: true });

const transactionSchema = new mongoose.Schema(
  {
    userId,
    type: { type: String, enum: ['income', 'expense', 'saving'], required: true },
    // Taking savings back out is recorded as a negative saving.
    amount: cents,
    date: { type: String, required: true },
    description: { type: String, default: '' },
    // Income and expenses have a category. Savings have a goal.
    categoryId: { type: mongoose.ObjectId, default: null },
    savingsGoalId: { type: mongoose.ObjectId, default: null },
  },
  { timestamps: true },
);
transactionSchema.index({ userId: 1, date: 1 });

const budgetSchema = new mongoose.Schema({
  userId,
  month: { type: String, required: true },
  categoryId: { type: mongoose.ObjectId, required: true },
  limit: cents,
});
budgetSchema.index({ userId: 1, month: 1, categoryId: 1 }, { unique: true });

const savingsGoalSchema = new mongoose.Schema(
  {
    userId: { ...userId, index: true },
    name: { type: String, required: true },
    target: cents,
    targetDate: { type: String, default: null },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Category = mongoose.model('Category', categorySchema);
export const Transaction = mongoose.model('Transaction', transactionSchema);
export const Budget = mongoose.model('Budget', budgetSchema);
export const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);
