import { getUser } from '../auth/service.js';
import { Message } from '../circle/models.js';
import { EntertainmentItem } from '../entertainment/models.js';
import { Budget, Category, SavingsGoal, Transaction } from '../finance/models.js';
import { Goal } from '../goals/models.js';
import { Habit, HabitLog } from '../habits/models.js';
import { LearningItem, LearningSession } from '../learning/models.js';
import { Activity, DailyLog, JournalEntry } from '../lifestyle/models.js';
import { Task } from '../tasks/models.js';
import { CustomType } from '../types/models.js';

const collections = {
  tasks: Task,
  habits: Habit,
  habitDays: HabitLog,
  goals: Goal,
  learning: LearningItem,
  learningTime: LearningSession,
  financeCategories: Category,
  transactions: Transaction,
  budgets: Budget,
  savingsGoals: SavingsGoal,
  checkIns: DailyLog,
  activities: Activity,
  journal: JournalEntry,
  entertainment: EntertainmentItem,
  ownCategories: CustomType,
  messagesYouSent: Message,
};

/** Everything a person has recorded, as it is stored. What friends sent or shared is not theirs. */
export async function collectData(userId) {
  const { name, email, avatar, startingBalance } = await getUser(userId);
  const lists = await Promise.all(
    Object.entries(collections).map(async ([name, model]) => [
      name,
      await model.find({ userId }).select('-userId -__v').lean(),
    ]),
  );
  return {
    about: 'Your LifeQuest records. Amounts of money are in cents, so 125050 is KSh 1,250.50.',
    savedAt: new Date(),
    profile: { name, email, avatar, startingBalance },
    ...Object.fromEntries(lists),
  };
}
