import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.ObjectId, required: true, index: true },
    name: { type: String, required: true },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], required: true },
    // For daily habits: 0 is Sunday, 6 is Saturday.
    daysOfWeek: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
    // For weekly and monthly habits.
    timesPerPeriod: { type: Number, default: 1 },
    routine: { type: String, default: '' },
    startDate: { type: String, required: true },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const habitLogSchema = new mongoose.Schema({
  userId: { type: mongoose.ObjectId, required: true },
  habitId: { type: mongoose.ObjectId, required: true },
  date: { type: String, required: true },
});
habitLogSchema.index({ userId: 1, habitId: 1, date: 1 }, { unique: true });

export const Habit = mongoose.model('Habit', habitSchema);
export const HabitLog = mongoose.model('HabitLog', habitLogSchema);
